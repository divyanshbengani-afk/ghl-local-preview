<script lang="ts" setup>
import { useEvent } from '@/composition/useEvent'
import { useVueI18n } from '@/plugin/vue-i18n'
import { Funnel, FunnelServices } from '@/service/FunnelService'
import { FUNNEL_TYPE } from '@/types'
import { CheckDone01Icon } from '@gohighlevel/ghl-icons/24/outline'
import { UIModal, UIModalFooter, UIModalHeader } from '@gohighlevel/ghl-ui'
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
const processing = ref(false)
const store = inject<any>('store')
const route = useRoute()
const locationId = route?.params?.location_id
const userId = store?.state?.user?.user?.id
const isFolder = ref(false)
function hideModal() {
  emit('update:showModal', false)
}
const isStoreFolder = computed(
  () => props.type === FUNNEL_TYPE.STORE && isFolder.value
)
const getTexts = () => {
  let title = t('funnel.deleteModelTitle')
  let description = t('funnel.deleteModelDescription')

  if (isFolder.value) {
    title = t('common.deleteModalFolder')
    description = t('common.deleteModalFolderDescription')
  } else if (props.type === FUNNEL_TYPE.WEBSITE) {
    title = t('website.deleteModelTitle')
    description = t('website.deleteModelDescription') + '?'
  } else if (props.type === FUNNEL_TYPE.WEBINAR) {
    title = t('webinar.deleteModelTitle')
    description = t('webinar.deleteModelDescription') + '?'
  } else if (props.funnelDetails?.isStoreActive) {
    title = t('store.deleteModelTitle')
    description = t('store.deleteModelDescription') + '?'
  }
  if (isStoreFolder.value) {
    title = t('common.deleteModalFolder')
    description = t('common.cannotDeleteFolder')
  }
  return { title, description }
}
const texts = computed(() => getTexts())

const submitCallback = async () => {
  try {
    processing.value = true
    if (isFolder.value) {
      await FunnelServices.deleteFolder({
        id: props.funnelDetails._id,
        locationId,
        userId,
      })
    } else {
      await FunnelServices.deleteFunnel({
        funnelId: props.funnelDetails._id,
        locationId,
        userId,
      })
    }
    await delay(4000)
    emit('success')
    hideModal()
    sendNotification({
      title: texts.value.title,
      description: `${props.funnelDetails.name} ${t('common.hasBeenDeleted')}`,
      type: 'success',
    })
  } catch (err) {
    console.error('Error in Deleting Folder/Funnel', err)
  } finally {
    processing.value = false
  }
}

watchEffect(
  () =>
    (isFolder.value = props.funnelDetails?.category === 'folder' ? true : false)
)
</script>
<template>
  <UIModal :show="showModal" @update:show="hideModal">
    <template #header>
      <UIModalHeader
        type="error"
        :title="texts.title"
        :description="texts.description"
        :icon="CheckDone01Icon"
        @close="hideModal"
        id="modal-header"
      >
      </UIModalHeader>
    </template>
    <!--  content goes here  -->
    <template #footer>
      <UIModalFooter
        v-if="!isStoreFolder"
        :positiveText="t('common.delete')"
        :negativeText="t('common.cancel')"
        @positive-click="submitCallback"
        @negative-click="hideModal"
        id="modal-footer"
        type="error"
        :loading="processing"
        :disabled="processing"
      >
      </UIModalFooter>
    </template>
  </UIModal>
</template>
