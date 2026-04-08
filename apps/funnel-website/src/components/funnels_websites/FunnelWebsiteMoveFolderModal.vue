<script name="FunnelWebsiteMoveFolderModal" setup lang="ts">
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
  UISelect,
} from '@gohighlevel/ghl-ui'
import { SelectBaseOption } from '@gohighlevel/ghl-ui/dist/types/components/select/Select.vue'
import { FormInst, FormRules } from 'naive-ui/es/form'
import { computed, inject, ref, watchEffect } from 'vue'
import { useRoute } from 'vue-router'

const props = defineProps<{
  showModal: boolean
  type: FUNNEL_TYPE
  folderData: Funnel[]
  funnelDetails?: Funnel
}>()

const emit = defineEmits<{
  (e: 'update:showModal', payload: boolean): void
  (e: 'success'): void
}>()

const t = useVueI18n()
const formRef = ref<{ getForm: () => FormInst } | null>()
const processing = ref(false)
const rules = computed<FormRules>(() => ({
  name: {
    required: true,
    message: t('common.folderNameValidation'),
    trigger: ['input', 'blur'],
  },
  folder: {
    required: buttonData.value.isRootSelected ? false : true,
    message: t('common.selectFolderValidation'),
    trigger: ['input', 'blur'],
  },
}))

const { sendNotification, delay } = useEvent()
const formValue = ref({ name: '', folder: '' })
const store = inject<any>('store')
const route = useRoute()
const locationId = route?.params?.location_id
const userId = store?.state?.user?.user?.id

const resetForm = () => {
  formValue.value.name = ''
  formValue.value.folder = ''
  formRef.value?.getForm()?.restoreValidation?.()
}

const hideModal = () => {
  emit('update:showModal', false)
}
const submitCallback = async () => {
  try {
    processing.value = true
    await formRef.value?.getForm()?.validate()
    await FunnelServices.moveToFolder({
      folderId: buttonData.value.isRootSelected
        ? 'root'
        : formValue.value.folder,
      funnelId: props.funnelDetails._id,
      locationId,
      userId,
    })
    await delay(4000)
    emit('success')
    hideModal()
    sendNotification({
      title: t('common.movedToFolderNotification'),
      description: `${props.funnelDetails.name} ${t(
        'common.hasBeenMovedToFolder'
      )}.`,
      type: 'success',
    })
  } catch (err) {
    console.error(err)
  } finally {
    processing.value = false
  }
}

const options = computed(
  () =>
    props.folderData?.reduce<SelectBaseOption[]>((acc, fol) => {
      if (fol._id !== props.funnelDetails?.parentId) {
        acc.push({ label: fol.name, value: fol._id })
      }
      return acc
    }, []) ?? []
)

const buttonData = computed(() => {
  const isRootSelected =
    props.funnelDetails?.parentId && !formValue.value?.folder
  const text = isRootSelected
    ? t('common.moveToRootFolder')
    : t('common.moveToSelectedFolder')
  return { isRootSelected, text }
})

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
        :title="t('common.moveToFolder')"
        @close="hideModal"
        :icon="CheckDone01Icon"
        id="modal-header"
      >
      </UIModalHeader>
    </template>
    <!--  content goes here  -->
    <UIModalContent>
      <UIForm :model="formValue" :rules="rules" ref="formRef" id="modal-form">
        <UIFormItem
          :label="
            type === FUNNEL_TYPE.FUNNEL
              ? t('funnel.createModalName')
              : t('website.createModalName')
          "
          path="name"
        >
          <UIInput
            v-model="formValue.name"
            :disabled="true"
            :placeholder="
              type === FUNNEL_TYPE.FUNNEL
                ? t('funnel.createModalName')
                : t('website.createModalName')
            "
            id="name"
          />
        </UIFormItem>
        <UIFormItem :label="t('common.folder')" path="folder">
          <UISelect
            v-model:value="formValue.folder"
            :clearable="true"
            id="move-to-folder"
            :options="options"
          ></UISelect>
        </UIFormItem>
      </UIForm>
    </UIModalContent>
    <template #footer>
      <UIModalFooter
        :positiveText="buttonData.text"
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
