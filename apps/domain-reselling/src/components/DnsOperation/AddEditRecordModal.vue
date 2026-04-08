<script setup lang="ts">
import { useEvent } from '@/composition/useEvent'
import { useRecord } from '@/composition/useRecord'
import { useUtils } from '@/composition/useUtils'
import { useVueI18n } from '@/plugin/vue-i18n'
import { DomainService } from '@/service/DomainService'
import { DnsRecord, DnsRecordTypeENUM } from '@/types/domain'
import { DomainHub } from '@/types/domain-hub'
import {
  UIForm,
  UIFormItem,
  UIModal,
  UIModalFooter,
  UIModalHeader,
} from '@gohighlevel/ghl-ui'
import { ref, watchEffect } from 'vue'

const props = defineProps<{
  domainDetails: DomainHub
  recordDetails?: DnsRecord
  showModal: boolean
  pendingZone?: boolean
}>()

const emit = defineEmits<{
  (e: 'onClose'): void
  (e: 'onSuccess'): void
}>()

const loading = ref(false)
const t = useVueI18n()
const { getRootOrSubdomain } = useUtils()
const { sendNotification } = useEvent()
const { form, formRef, formRules, renderForm } = useRecord()

const onSaveRecord = async () => {
  try {
    loading.value = true
    try {
      await formRef.value?.getForm()?.validate()
    } catch (e) {
      console.error(e)
      return
    }
    if (props.recordDetails) {
      if (props.recordDetails.type !== form.type) {
        await DomainService.updateRecord(
          props.domainDetails._id,
          props.recordDetails.id,
          {
            name: form.name,
            type: form.type,
            content: form.content,
            ttl: parseInt(form.ttl),
            priority: form.priority,
            proxied: false,
          },
          props.pendingZone || false
        )
      } else {
        await DomainService.replaceRecord(
          props.domainDetails._id,
          props.recordDetails.id,
          {
            name: form.name,
            type: form.type,
            content: form.content,
            ttl: parseInt(form.ttl),
            priority: form.priority,
            proxied: false,
          },
          props.pendingZone || false
        )
      }
    } else {
      await DomainService.createRecord(
        props.domainDetails._id,
        {
          name: form.name,
          type: form.type,
          content: form.content,
          ttl: parseInt(form.ttl),
          priority: form.priority,
          proxied: false,
        },
        props.pendingZone || false
      )
    }
    sendNotification({
      type: 'success',
      title: props.recordDetails
        ? t('recordUpdatedSuccessfulMessage')
        : t('recordAddedSuccessfulMessage'),
    })
    emit('onSuccess')
  } catch (err) {
    let message = t('somethingWentWrongErrorMessage')
    if (err.response?.data?.message.includes('already exists')) {
      message = t('recordAlreadyExistErrorMessage')
    }
    sendNotification({
      type: 'error',
      title: t('error'),
      description: message,
    })
    console.error(err)
  } finally {
    loading.value = false
  }
}

const prefillForm = () => {
  form.name = props.recordDetails
    ? getRootOrSubdomain(props.recordDetails.name)
    : ''
  form.type = props.recordDetails
    ? DnsRecordTypeENUM[props.recordDetails.type]
    : DnsRecordTypeENUM.A
  form.content = props.recordDetails ? props.recordDetails.content : ''
  form.ttl = props.recordDetails ? props.recordDetails.ttl + '' : '1'
  form.priority = props.recordDetails
    ? props.recordDetails?.priority
    : undefined
  form.proxied = props.recordDetails ? props.recordDetails?.proxied : false
}

watchEffect(() => {
  if (props.showModal) {
    formRef.value?.getForm().restoreValidation()
    prefillForm()
  }
})
</script>

<template>
  <UIModal
    :show="showModal"
    id="add-edit-record-modal"
    data-testid="add-edit-record-modal"
    role="dialog"
    aria-labelledby="add-edit-record-title"
  >
    <template #header>
      <UIModalHeader
        id="add-edit-record-header"
        data-testid="add-edit-record-header"
        type="error"
        :title="recordDetails ? t('editDnsRecord') : t('addDnsRecord')"
        @close="$emit('onClose')"
      >
      </UIModalHeader>
    </template>
    <UIForm
      class="grid grid-cols-5 gap-2 my-2"
      ref="formRef"
      id="record-form"
      data-testid="dns-record-form"
      :rules="formRules"
      :model="form"
      role="form"
    >
      <template v-for="item in renderForm" :key="item.key">
        <UIFormItem
          :path="item.key"
          :label="item.label"
          :rules="item.rules"
          :class="item.className"
          :data-testid="`form-item-${item.key}`"
        >
          <component :is="item.component" :aria-label="item.label" />
        </UIFormItem>
      </template>
    </UIForm>
    <template #footer>
      <UIModalFooter
        :loading="loading"
        :positiveText="recordDetails ? t('update') : t('save')"
        :negativeText="t('cancel')"
        @positive-click="onSaveRecord"
        @negative-click="$emit('onClose')"
        type="primary"
        id="modal-footer"
      />
    </template>
  </UIModal>
</template>

<style scoped></style>
