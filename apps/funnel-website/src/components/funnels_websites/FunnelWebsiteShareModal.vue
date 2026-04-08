<script name="FunnelWebsiteShareModal" setup lang="ts">
import { useEvent } from '@/composition/useEvent'
import config from '@/config'
import { copyToClipboard } from '@/helper/const'
import { useVueI18n } from '@/plugin/vue-i18n'
import { Funnel, FunnelServices } from '@/service/FunnelService'
import { FUNNEL_TYPE, SHARE_TYPE } from '@/types'
import {
  AlertTriangleIcon,
  Building07Icon,
  CheckDone01Icon,
  Copy04Icon,
  LinkBroken02Icon,
  Rocket02Icon,
  User02Icon,
} from '@gohighlevel/ghl-icons/24/outline'
import {
  UIButton,
  UIForm,
  UIFormItem,
  UIInput,
  UIModal,
  UIModalContent,
  UIModalFooter,
  UIModalHeader,
  UISelect,
  UITextMdMedium,
  UITextXsMedium,
} from '@gohighlevel/ghl-ui'
import { FormInst, FormRules } from 'naive-ui/es/form'
import { SelectRenderLabel } from 'naive-ui/es/select'
import { computed, h, inject, ref, watchEffect } from 'vue'
import { useRouter } from 'vue-router'

const props = defineProps<{
  showModal: boolean
  funnelDetails?: Funnel
}>()

const emit = defineEmits<{
  (e: 'update:showModal', payload: boolean): void
}>()

const t = useVueI18n()
const { sendNotification } = useEvent()
const router = useRouter()
const shareId = ref<string>()
const formRef = ref<{ getForm: () => FormInst } | null>()
const store = inject<any>('store')
const processing = ref(false)
const rules: FormRules = {
  share_with: {
    required: true,
    message: `Please select Access Type`,
    trigger: ['blur', 'input'],
  },
}
const formValue = ref({ share_with: SHARE_TYPE.ALL })

const hideModal = () => {
  emit('update:showModal', false)
}

const actionButton = async () => {
  try {
    await formRef.value?.getForm()?.validate()
    hideModal()
    if (sharingCondition.value.action === 'Upgrade Plan') {
      router.push({ name: 'account_billing' })
    }
    if (sharingCondition.value.copyLink) {
      copyFunnelLink()
    }
  } catch (err) {
    console.error(err)
  }
}

const renderLabel: SelectRenderLabel = option => {
  const icon =
    option.value === SHARE_TYPE.ALL
      ? User02Icon
      : option.value === SHARE_TYPE.AGENCY
      ? Building07Icon
      : LinkBroken02Icon
  return h('div', { class: 'flex gap-2' }, [
    h(icon, { class: 'h-4 w-4' }),
    h(
      UITextXsMedium,
      {},
      {
        default: () => option.label,
      }
    ),
  ])
}

const fetchShareFunnelDetails = async () => {
  // Fetch Existing Share Funnel Details
  try {
    const {
      data: { data: shareDetails },
    } = await FunnelServices.getShareFunnelDetails(props.funnelDetails._id)
    if (shareDetails) {
      formValue.value.share_with = shareDetails.shareWith
      shareId.value = shareDetails.shareId
    }
  } catch (err) {
    console.error('Error Fetching Share Funnel Details')
    shareId.value = null
    formValue.value.share_with = SHARE_TYPE.ALL
  }
}

const fetchNewShareLink = async () => {
  // Generate Share Link
  try {
    processing.value = true
    const response = await FunnelServices.getShareFunnelUrl({
      funnelId: props.funnelDetails._id,
      shareWith: formValue.value.share_with,
      companyId: companyDetails.value.id,
      shareId: shareId.value ?? undefined,
    })
    shareId.value = response.data.data.shareId
  } catch (error) {
    console.error('error while getting share link --> ', error)
  } finally {
    processing.value = false
  }
}

const copyFunnelLink = () => {
  try {
    copyToClipboard(shareLink.value)
    sendNotification(
      {
        title: t('common.copiedToClipboardNotification'),
        type: 'success',
      },
      true
    )
  } catch (err) {
    console.error(err)
    sendNotification({
      title: t('common.copiedToClipboardNotificationError'),
      type: 'error',
    })
  }
}

const onUpdateDropDownValue = async (val: SHARE_TYPE) => {
  formValue.value.share_with = val
  if (sharingCondition.value.action === 'Upgrade Plan') {
    return
  }
  try {
    await fetchNewShareLink()
    sendNotification({
      title: t('common.permissionUpdateNotification'),
      type: 'success',
    })
  } catch (err) {
    sendNotification({
      title: t('common.permissionUpdateNotificationError'),
      type: 'error',
    })
    console.error('Error Updating Permission')
  }
}

const companyDetails = computed(() => {
  const plan = store.state.company.company.stripe_active_plan
  return {
    referral_id: store.state.company.company.referral_id,
    companyName: store.state.company.company.name,
    id: store.state.company.company.id,
    is97: plan === 'agency_monthly_97' || plan === 'agency_annual_97',
    is297: plan === 'agency_monthly_297' || plan === 'agency_annual_297',
    is497: plan === 'agency_monthly_497' || plan === 'agency_annual_497',
  }
})

const options = computed<SelectBaseOption[]>(() => [
  {
    value: SHARE_TYPE.ALL,
    label: t('common.anyoneWithTheLink'),
  },
  {
    value: SHARE_TYPE.AGENCY,
    label: `${t('common.anyoneWithin')} ${
      companyDetails.value?.companyName ?? ''
    }`,
  },
  {
    value: SHARE_TYPE.REMOVE,
    label: t('common.removeSharing'),
  },
])

const sharingCondition = computed(() => {
  let checks = {
    copyLink: true,
    action: 'Done',
    warning: false,
    text: t('common.done'),
  }
  if (
    formValue.value.share_with !== SHARE_TYPE.ALL &&
    (companyDetails.value.is97 || companyDetails.value.is297)
  ) {
    checks = {
      copyLink: false,
      action: 'Upgrade Plan',
      warning: true,
      text: t('common.upgradePlan'),
    }
  } else if (
    formValue.value.share_with === SHARE_TYPE.REMOVE &&
    companyDetails.value.is497
  ) {
    checks = {
      copyLink: false,
      action: 'Done',
      warning: false,
      text: t('common.done'),
    }
  }
  return checks
})

const shareLink = computed(() => {
  let link = `${config.FUNNEL_SHARE_URL}/?fp_ref=${companyDetails.value?.referral_id}&funnel_share=${shareId.value}`
  if (config.mode === 'development') {
    link = `${config.FUNNEL_SHARE_URL}/${shareId.value}`
  }
  return link
})

watchEffect(async () => {
  if (props.funnelDetails) {
    // Get Existing Details
    await fetchShareFunnelDetails()
    // If Not Exist Then Generate Link
    if (!shareId.value) {
      await fetchNewShareLink()
    }
  }
})

const getTexts = () => {
  let title = t('funnel.shareModalTitle')
  let description = t('funnel.shareModalDescription')

  if (props.funnelDetails?.type === FUNNEL_TYPE.WEBSITE) {
    title = t('website.shareModalTitle')
    description = t('website.shareModalDescription')
  }
  if (props.funnelDetails?.isStoreActive) {
    title = t('store.shareModalTitle')
    description = t('store.shareModalDescription')
  }
  if (props.funnelDetails?.type === FUNNEL_TYPE.WEBINAR) {
    title = t('webinar.shareModalTitle')
    description = t('webinar.shareModalDescription')
  }
  return { title, description }
}
const texts = computed(() => getTexts())
</script>

<template>
  <UIModal :show="showModal" id="modal">
    <template #header>
      <UIModalHeader
        type="primary"
        :title="texts.title"
        :description="texts.description"
        @close="hideModal"
        :icon="CheckDone01Icon"
        id="modal-header"
      >
      </UIModalHeader>
    </template>
    <!--  content goes here  -->
    <UIModalContent>
      <UIForm :model="formValue" :rules="rules" ref="formRef" id="modal-form">
        <UIFormItem :label="t('common.access')" path="share_with">
          <UISelect
            :value="formValue.share_with"
            @update:value="onUpdateDropDownValue"
            id="share-width"
            :options="options"
            :render-label="renderLabel"
          >
          </UISelect>
        </UIFormItem>
        <div
          v-if="sharingCondition.warning"
          class="-mt-2 self-stretch rounded-[16px] bg-[#FEF0C7] flex flex-row p-[4px_10px_4px_4px] box-border items-center justify-center gap-[8px] mix-blend-multiply text-sm text-brown"
        >
          <div
            class="rounded-[16px] bg-[#FFFAEB] flex flex-row p-[4px] box-border items-center justify-start mix-blend-normal"
          >
            <AlertTriangleIcon class="h-4 w-4" />
          </div>
          <div
            class="relative text-[#B54708] leading-[18px] font-medium inline-block"
          >
            {{ t('common.proPlanOptionAvailable') }}
          </div>
        </div>
        <UIFormItem
          :label="t('common.shareLink')"
          path="share_link"
          v-if="sharingCondition.copyLink"
        >
          <UIInput
            :model-value="shareLink"
            :disabled="true"
            :readonly="true"
            :loading="processing"
            :placeholder="t('common.shareLink')"
            id="share-link"
          />
        </UIFormItem>
      </UIForm>
    </UIModalContent>
    <template #footer>
      <UIModalFooter id="modal-footer">
        <template #actionRight>
          <UIButton
            :loading="processing"
            @click="actionButton"
            id="save"
            type="primary"
          >
            <Rocket02Icon
              class="w-5 h-5 mr-1"
              v-if="sharingCondition.action === 'Upgrade Plan'"
            />
            {{ sharingCondition.text }}</UIButton
          >
        </template>
        <template #actionLeft>
          <UIButton
            id="copy-link"
            @click="copyFunnelLink"
            text
            class="py-[10px]"
            v-if="sharingCondition.copyLink"
          >
            <Copy04Icon class="h-5 w-5 mr-1" />
            <UITextMdMedium>{{
              t('common.copyLink')
            }}</UITextMdMedium></UIButton
          >
        </template>
      </UIModalFooter>
    </template>
  </UIModal>
</template>
