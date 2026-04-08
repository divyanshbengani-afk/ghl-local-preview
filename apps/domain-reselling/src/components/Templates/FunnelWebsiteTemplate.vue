<script setup lang="ts">
import { useDomainAutoComplete } from '@/composition/useDomainAutoComplete'
import { useDomainConnect } from '@/composition/useDomainConnect'
import { useEvent } from '@/composition/useEvent'
import { useVueI18n } from '@/plugin/vue-i18n'
import {
  DOMAIN_CONNECT_PRODUCT_TYPES,
  DomainConnectPayload,
} from '@/types/domain'
import { DomainHub } from '@/types/domain-hub'
import {
  UIButton,
  UIForm,
  UIFormItem,
  UIInputAutoComplete,
} from '@gohighlevel/ghl-ui'
import { getDomain } from 'tldts'
import { inject, onBeforeUnmount, onMounted, reactive, ref, toRef } from 'vue'
import FunnelWebsiteLinkForm from './FunnelWebsiteLinkForm.vue'

defineEmits<{
  (event: 'showHome'): void
}>()

const props = defineProps<{
  domainDetails?: DomainHub
}>()

const { sendNotification } = useEvent()
const t = useVueI18n()
const emitter = inject<any>('emitter')
const formRef = ref()

const form = reactive({
  domain: '',
})

const {
  isFunnelWebsiteDefaultDomain,
  isDomainConnectProcessing,
  onReceiveDomainConnect,
  funnelDomainDetails,
} = useDomainConnect()
const { filteredDomainList, getShow } = useDomainAutoComplete(
  toRef(() => form.domain)
)

const onSubmitForm = async () => {
  try {
    try {
      await formRef.value?.getForm()?.validate()
    } catch (err) {
      console.error('Error while validating form', err)
      return
    }
    isDomainConnectProcessing.value = true
    emitter.emit('domain-connect-show', {
      team: DOMAIN_CONNECT_PRODUCT_TYPES.FUNNELWEBSITE,
      addRootOrWWW: true,
      prefillDomain: form.domain,
    } as DomainConnectPayload)
  } catch (err) {
    const message = err?.message || t('somethingWentWrongErrorMessage')
    sendNotification({
      type: 'error',
      title: t('error'),
      description: message,
    })
    console.error('Error while validating form', err)
  } finally {
    isDomainConnectProcessing.value = false
  }
}

const formRules = {
  domain: {
    required: true,
    trigger: 'blur',
    asyncValidator: async (_rule, value) => {
      if (!value) {
        return Promise.reject(new Error(t('domainRequiredValidation')))
      }
      const validDomain = getDomain(value)
      if (!validDomain) {
        return Promise.reject(new Error(t('domainInvalidValidation')))
      }
      if (
        props.domainDetails?.domain &&
        props.domainDetails.domain !== validDomain
      ) {
        return Promise.reject(
          new Error(
            t('cannotChangeDomain', { domain: props.domainDetails.domain })
          )
        )
      }
      return Promise.resolve()
    },
  },
}

onMounted(async () => {
  if (props.domainDetails) {
    form.domain = props.domainDetails.domain
  }

  emitter.on('onSendDomainConnectPayload', onReceiveDomainConnect)
})

onBeforeUnmount(() => {
  emitter.off('onSendDomainConnectPayload')
})
</script>

<template>
  <div class="flex flex-col flex-1">
    <FunnelWebsiteLinkForm
      @success="$emit('showHome')"
      :domainDetails="funnelDomainDetails"
      v-if="isFunnelWebsiteDefaultDomain"
    />
    <UIForm
      v-else
      class="pt-3"
      id="domain-connect-form"
      ref="formRef"
      :rules="formRules"
      :model="form"
    >
      <UIFormItem :label="t('domain')" path="domain">
        <UIInputAutoComplete
          v-model:value="form.domain"
          :options="filteredDomainList"
          :get-show="getShow"
          :placeholder="t('suggestionInputRequiredValidation')"
        />
      </UIFormItem>
      <div class="flex justify-end mt-3">
        <UIButton
          id="add-records"
          data-testid="continue-domain-connect"
          type="primary"
          size="medium"
          :loading="isDomainConnectProcessing"
          @click="onSubmitForm"
        >
          {{ t('continue') }}
        </UIButton>
      </div>
    </UIForm>
  </div>
</template>

<style lang="scss" scoped></style>
