<script setup lang="ts" name="DomainRenewalModal">
import { formatDate } from '@/helper/utility'
import { useVueI18n } from '@/plugin/vue-i18n'
import { DomainService } from '@/service/DomainService'
import {
  AlertTriangleIcon,
  XCloseIcon,
} from '@gohighlevel/ghl-icons/24/outline'
import {
  UIButton,
  UICheckbox,
  UIModal,
  UITextMdMedium,
  UITextSmMedium,
} from '@gohighlevel/ghl-ui'
import dayjs from 'dayjs'
import { computed, ref } from 'vue'

const props = defineProps<{
  modelValue: boolean
  domainId?: string
  renewalPrice: number
  renewalPeriod: number
  domainName: string
  expiryDate: Date
  locationId: string
  companyId: string
  isRecoverable: boolean
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void
  (e: 'refresh'): void
}>()

const t = useVueI18n()
const isRenewing = ref(false)
const termsAccepted = ref(false)
const show = computed({
  get: () => props.modelValue,
  set: value => emit('update:modelValue', value),
})

const handleCancel = () => {
  show.value = false
}

const handleConfirm = async () => {
  if (!props?.domainId) {
    console.error('No domain details available for renewal')
    return
  }

  try {
    isRenewing.value = true
    await DomainService.manualRenewDomain(
      props.domainName,
      props.renewalPeriod,
      props.domainId
    )
  } catch (error) {
    console.error('Error renewing domain:', error)
  } finally {
    isRenewing.value = false
    show.value = false
    emit('refresh')
  }
}

const recoverableDate = computed(() => {
  const recoveryDate = dayjs(props.expiryDate).add(28, 'days')
  return dayjs(recoveryDate).format('MMM DD, YYYY')
})

const termsAndConditionLabel = computed(() => {
  return t('termsAndConditionLabel', {
    terms_and_conditions: `<a
      target="_blank"
      href="https://www.leadconnectorhq.com/terms2"
      aria-label="Read terms and conditions (opens in new tab)"
      data-testid="terms-and-condition-link"
      ><UITextMdMedium class="text-primary-700 font-semibold">${t(
        'termsAndConditionLink'
      )}</UITextMdMedium></a>`,
  })
})
</script>

<template>
  <UIModal
    :show="show"
    @update:modelValue="emit('update:modelValue', $event)"
    :closable="true"
    :maskClosable="true"
    :width="576"
  >
    <template #header>
      <div class="flex flex-col gap-2">
        <div class="flex items-center justify-between">
          <div>
            <UITextLgMedium>{{
              t('domainRenew.renewDomainTitle')
            }}</UITextLgMedium>
          </div>
          <div>
            <UIButton
              id="renew-modal-close-button"
              type="default"
              size="medium"
              :disabled="false"
              :loading="false"
              :ghost="false"
              :quaternary="true"
              :circle="true"
              :text="false"
              @click="handleCancel"
            >
              <XCloseIcon class="w-5 h-5" />
            </UIButton>
          </div>
        </div>
        <div>
          <UITextSmMedium
            >{{ t('domainRenew.renewDomainDescription')
            }}<b>{{ ' ' + t('domainRenew.renew') }}</b></UITextSmMedium
          >
        </div>
      </div>
    </template>

    <template #default>
      <div
        v-if="props.isRecoverable"
        class="flex items-center mt-[16px] gap-3 bg-warning-25 p-[16px] rounded-xl border border-warning-300 border-solid"
      >
        <div><AlertTriangleIcon class="w-5 h-5 text-warning-700" /></div>
        <div>
          <UITextSmMedium class="text-warning-700">{{
            t('domainRenew.expiredDomainRenewal', {
              expiryDate: recoverableDate,
            })
          }}</UITextSmMedium>
        </div>
      </div>
      <div
        class="p-6 my-[16px] space-y-4 bg-[#F9FAFB] rounded-lg border border-gray-200 border-solid"
      >
        <div class="flex flex-col gap-1.5">
          <div class="grid grid-cols-3 items-center gap-2">
            <div class="text-gray-600">
              <UITextSmMedium>{{ t('domain') }}:</UITextSmMedium>
            </div>
            <div class="text-gray-900 col-span-2">
              <UITextSmMedium>{{ props.domainName }}</UITextSmMedium>
            </div>
          </div>
          <div class="grid grid-cols-3 items-center gap-2">
            <div class="text-gray-600">
              <UITextSmMedium>{{ t('domainRenew.price') }}:</UITextSmMedium>
            </div>
            <div class="text-gray-900 col-span-2">
              <UITextSmMedium
                >${{ props.renewalPrice }} ({{ t('domainRenew.for') }}
                {{ props.renewalPeriod }} {{ t('year') }})</UITextSmMedium
              >
            </div>
          </div>
          <div class="grid grid-cols-3 items-center gap-2">
            <div class="text-gray-600">
              <UITextSmMedium>{{ t('expireOn') }}:</UITextSmMedium>
            </div>
            <div class="text-gray-900 col-span-2">
              <UITextSmMedium>{{
                formatDate(props.expiryDate)
              }}</UITextSmMedium>
            </div>
          </div>
        </div>
      </div>
    </template>

    <template #footer>
      <div class="flex justify-between gap-2">
        <div class="flex justify-between items-center gap-2">
          <UICheckbox
            v-model:checked="termsAccepted"
            class="text-sm"
            id="terms-checkbox"
            :aria-label="
              t('enableDomainPurchaseModal.acceptTermsAndConditions')
            "
          >
            <UITextMdMedium
              class="pl-1"
              data-testid="terms-and-condition-label"
            >
              <span v-html="termsAndConditionLabel"></span>
            </UITextMdMedium>
          </UICheckbox>
        </div>
        <div class="flex justify-end space-x-3">
          <UIButton id="domain-renew-cancel" @click="handleCancel">
            {{ t('cancel') }}
          </UIButton>
          <UIButton
            id="domain-renew-confirm"
            type="primary"
            :loading="isRenewing"
            @click="handleConfirm"
            :disabled="!termsAccepted"
          >
            {{ t('domainRenew.renew') }}
          </UIButton>
        </div>
      </div>
    </template>
  </UIModal>
</template>
