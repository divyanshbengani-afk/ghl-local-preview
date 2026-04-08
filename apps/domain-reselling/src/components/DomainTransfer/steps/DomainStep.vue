<script setup lang="ts">
import { useDomainTransfer } from '@/composition/useDomainTransfer'
import { useVueI18n } from '@/plugin/vue-i18n'
import { DOMAIN_TRANSFER_UNAVAILABILITY_REASONS } from '@/types/domain'
import { CheckIcon } from '@gohighlevel/ghl-icons/24/outline'
import {
  UIButton,
  UICard,
  UIForm,
  UIFormItem,
  UIInput,
  UITextLgMedium,
  UITextMdNormal,
  UITextSmMedium,
  UITextSmNormal,
} from '@gohighlevel/ghl-ui'
import { getDomain } from 'tldts'
import { onMounted, ref } from 'vue'

const props = defineProps<{
  domain?: string
  locationId: string
}>()

const emit = defineEmits<{
  (e: 'set-domain', domain: string): void
  (
    e: 'set-eligible',
    payload: {
      transferrable: boolean
      unAvailabilityReason?: DOMAIN_TRANSFER_UNAVAILABILITY_REASONS
      domainRegistrationDate?: string
    }
  ): void
  (e: 'next-step'): void
  (e: 'set-transfer-id', id: string): void
  (e: 'set-step', step: number): void
}>()

const { checkDomainTransferConditions, fetchDomainInfo } = useDomainTransfer()

const formRef = ref(null)
const formModel = ref({
  domain: '',
})
const t = useVueI18n()
const { changeQueryParams } = useDomainTransfer()
const loading = ref(false)

const formRules = {
  domain: {
    required: true,
    trigger: 'blur',
    asyncValidator: async (_rule, value) => {
      if (!value?.trim()) {
        return Promise.reject(new Error(t('domainRequiredValidation')))
      }
      const validDomain = getDomain(value)
      if (!validDomain) {
        return Promise.reject(new Error(t('domainInvalidValidation')))
      }
      return Promise.resolve()
    },
  },
}

const handleContinue = async () => {
  if (!formRef.value) return
  loading.value = true
  try {
    await formRef.value.getForm().validate()

    const rootDomain = getDomain(formModel.value.domain)

    emit('set-domain', rootDomain)
    const domainTransferConditions = await checkDomainTransferConditions({
      domain: rootDomain,
    })

    if (domainTransferConditions?.pendingTransferId) {
      emit('set-transfer-id', domainTransferConditions.pendingTransferId)

      // redirect to Approve (step 5)
      emit('set-step', 5)
      changeQueryParams('transferDomainStep5')
      return
    }

    emit('set-eligible', {
      transferrable: domainTransferConditions?.transferrableWithoutLock,
      unAvailabilityReason:
        domainTransferConditions?.domainTransferUnavailabilityReason,
      domainRegistrationDate: domainTransferConditions?.domainRegistrationDate,
    })
    emit('next-step')
  } catch (error) {
    console.error(error)
  } finally {
    loading.value = false
  }
}

const benefits = [
  t('domainTransfer.benefits.noSubscriptionTimeLost'),
  t('domainTransfer.benefits.fixedRenewalCosts'),
  t('domainTransfer.benefits.allUnderOneRoof'),
  t('domainTransfer.benefits.seamlessConnection'),
  t('domainTransfer.benefits.hassleFree'),
  t('domainTransfer.benefits.freeSSL'),
  t('purchaseDomainSection.freeDDoSProtection'),
]

onMounted(() => {
  changeQueryParams('transferDomainStep1')
  if (props.domain) {
    formModel.value.domain = props.domain
  }
})
</script>

<template>
  <div class="domain-step flex gap-4" data-testid="domain-step">
    <UICard
      class="w-2/3 rounded-xl shadow-sm"
      data-testid="domain-step-main-card"
    >
      <div class="py-1">
        <div class="flex flex-col gap-2">
          <UITextLgMedium
            tag="h2"
            class="text-gray-900"
            data-testid="domain-step-title"
          >
            {{ t('domainTransfer.domainDetails') }}
          </UITextLgMedium>
          <UITextSmNormal
            class="text-[#101828]"
            data-testid="domain-step-subtitle"
          >
            {{ t('domainTransfer.enterDomainToTransfer') }}
          </UITextSmNormal>
        </div>

        <UIForm
          id="domain-transfer-form"
          :model="formModel"
          :rules="formRules"
          ref="formRef"
          data-testid="domain-transfer-form"
        >
          <UIFormItem path="domain" data-testid="domain-form-item">
            <UIInput
              id="domain-transfer-input"
              v-model="formModel.domain"
              :placeholder="t('domainTransfer.domainPlaceholder')"
              data-testid="domain-transfer-input"
            />
          </UIFormItem>
        </UIForm>

        <div class="flex justify-end mt-4">
          <UIButton
            id="domain-transfer-continue-button"
            type="primary"
            :loading="loading"
            @click="handleContinue"
            data-testid="domain-continue-button"
          >
            <UITextSmMedium class="font-semibold">{{
              t('continue')
            }}</UITextSmMedium>
          </UIButton>
        </div>
      </div>
    </UICard>

    <UICard
      class="w-1/3 rounded-xl shadow-sm"
      data-testid="domain-benefits-card"
    >
      <div class="py-1">
        <UITextLgMedium
          class="text-gray-900 mb-4"
          data-testid="why-transfer-title"
        >
          {{ t('domainTransfer.whyTransferIn') }}
        </UITextLgMedium>
        <div class="flex flex-col gap-4" data-testid="benefits-list">
          <div
            v-for="(benefit, index) in benefits"
            :key="index"
            class="flex items-start gap-3"
            :data-testid="`benefit-item-${index}`"
          >
            <div
              class="bg-[#D1FADF] w-6 h-6 rounded-xl flex items-center justify-center"
            >
              <CheckIcon class="w-4 h-4 text-[#12B76A]" />
            </div>
            <UITextMdNormal class="text-[#475467] text-base">
              {{ benefit }}
            </UITextMdNormal>
          </div>
        </div>
      </div>
    </UICard>
  </div>
</template>

<style scoped></style>
