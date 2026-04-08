<script name="FunnelWebsiteFolderModal" setup lang="ts">
import { useEvent } from '@/composition/useEvent'
import { useVueI18n } from '@/plugin/vue-i18n'
import { Funnel, FunnelServices } from '@/service/FunnelService'
import { FUNNEL_TYPE } from '@/types'
import { CheckDone01Icon } from '@gohighlevel/ghl-icons/24/outline'
import {
  UIForm,
  UIFormItem,
  UIInput,
  UIModal,
  UIModalContent,
  UIModalFooter,
  UIModalHeader,
} from '@gohighlevel/ghl-ui'
import { FormInst, FormRules } from 'naive-ui/es/form'
import { computed, inject, ref, watchEffect } from 'vue'
import { useRoute } from 'vue-router'

const props = defineProps<{
  showModal: boolean
  type: FUNNEL_TYPE
  funnelDetails?: Funnel
}>()

const emit = defineEmits<{
  (e: 'update:showModal', payload: boolean): void
  (e: 'success'): void
}>()

const t = useVueI18n()
const { sendNotification, delay } = useEvent()
const formRef = ref<{ getForm: () => FormInst } | null>(null)
const store = inject<any>('store')
const route = useRoute()
const locationId = route?.params?.location_id
const userId = store?.state?.user?.user?.id
const processing = ref(false)
const rules: FormRules = {
  name: {
    required: true,
    validator(_, value) {
      if (!value.trim()) {
        return new Error(t('common.folderNameValidation'))
      }
      return true
    },
    trigger: ['input', 'blur'],
  },
}
const formValue = ref({ name: '' })

const resetForm = () => {
  formValue.value.name = ''
  formRef.value?.getForm()?.restoreValidation?.()
}

const hideModal = () => {
  emit('update:showModal', false)
}
const submitCallback = async () => {
  try {
    processing.value = true
    await formRef.value?.getForm()?.validate()
    let res
    if (props.funnelDetails) {
      await FunnelServices.renameFolder({
        folderId: props.funnelDetails._id,
        locationId,
        name: formValue.value.name,
        userId,
      })
    } else {
      res = await FunnelServices.createFolder({
        locationId,
        name: formValue.value.name,
        type:
          props.type === FUNNEL_TYPE.STORE ? FUNNEL_TYPE.WEBSITE : props.type,
        userId,
      })
    }
    await delay(4000)
    emit('success')
    sendNotification({
      title: props.funnelDetails
        ? t('common.folderUpdated')
        : t('common.folderCreated'),
      description: `${props.funnelDetails?.name ?? res.data.name} ${
        props.funnelDetails
          ? t('common.hasBeenUpdated')
          : t('common.hasBeenCreated')
      }`,
      type: 'success',
    })
    hideModal()
  } catch (err) {
    console.error(err)
  } finally {
    processing.value = false
  }
}

const modalTitle = computed(() =>
  props.funnelDetails ? t('common.renameFolder') : t('common.createFolder')
)
watchEffect(() => {
  resetForm()
  formValue.value.name = props.funnelDetails?.name ?? ''
})
</script>

<template>
  <UIModal :show="showModal" id="modal">
    <template #header>
      <UIModalHeader
        type="primary"
        :title="modalTitle"
        :description="t(`${type}.createFolderModalDescription`)"
        @close="hideModal"
        :icon="CheckDone01Icon"
        id="modal-header"
      >
      </UIModalHeader>
    </template>
    <!--  content goes here  -->
    <UIModalContent>
      <UIForm :model="formValue" :rules="rules" ref="formRef" id="modal-form">
        <UIFormItem :label="t('common.folderName')" path="name">
          <UIInput
            v-model="formValue.name"
            :placeholder="t('common.folderName')"
            id="name"
          />
        </UIFormItem>
      </UIForm>
    </UIModalContent>
    <template #footer>
      <UIModalFooter
        :positiveText="t('common.confirm')"
        :negativeText="t('common.cancel')"
        @positive-click="submitCallback"
        @negative-click="hideModal"
        :loading="processing"
        :disabled="processing"
        id="modal-footer"
        type="primary"
      >
      </UIModalFooter>
    </template>
  </UIModal>
</template>
