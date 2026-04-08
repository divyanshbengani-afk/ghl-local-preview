<script setup lang="ts">
  import { useDomainTransfer } from '@/composition/useDomainTransfer'
  import { useEvent } from '@/composition/useEvent'
  import { useVueI18n } from '@/plugin/vue-i18n'
  import { DomainInfoResponse, TransferService } from '@/service/DomainTransferService'
  import { DOMAIN_TRANSFER_UNAVAILABILITY_REASONS } from '@/types/domain'
  import { CheckCircleIcon, HelpCircleIcon, XCircleIcon } from '@gohighlevel/ghl-icons/24/outline'
  import { UIAlert, UIButton, UICard, UITable, UITextLgMedium, UITextMdMedium, UITextSmMedium } from '@gohighlevel/ghl-ui'
  import { computed, h, inject, onMounted, ref } from 'vue'
  import UnavailabilityReasonModal from '../modals/UnavailabilityReasonModal.vue'
  import TransferInBenefitsTabs from '../TransferInBenefitsTabs.vue'
  const props = defineProps<{
    domain: string
    locationId: string
    domainEligibility: {
      transferrable: boolean
      unAvailabilityReason?: DOMAIN_TRANSFER_UNAVAILABILITY_REASONS
      domainRegistrationDate?: string
    }
  }>()

  const emit = defineEmits<{
    (e: 'set-transfer-id', id: string): void
    (e: 'next-step'): void
    (e: 'prev-step'): void
    (e: 'set-name-servers', nameServers: string[]): void
  }>()

  const t = useVueI18n()
  const { sendNotification } = useEvent()
  const { fetchDomainInfo, changeQueryParams, resetQueryParams } = useDomainTransfer()
  const domainInfo = ref<DomainInfoResponse>()
  const loading = ref<boolean>(false)
  const isTableLoading = ref<boolean>(false)
  const showReasonModal = ref<boolean>(false)
  const locale = inject<string>('locale')

  const resolvedLocale = computed(() => locale?.replace('_', '-') || 'en-US')

  const tableColumns = computed(() => [
    {
      title: t('domain'),
      key: 'domain',
      render: row =>
        h(
          UITextSmMedium,
          { class: 'text-gray-900' },
          {
            default: () => row.domain,
          }
        ),
    },
    {
      title: t('domainTransfer.currentRegistrar'),
      key: 'registrar',
      render: row =>
        h(
          UITextSmMedium,
          { class: 'text-gray-900' },
          {
            default: () => row.registrar,
          }
        ),
    },
    {
      title: t('domainTransfer.eligibilityCheck.currentExpiration'),
      key: 'expiry',
      render: row =>
        h(
          UITextSmMedium,
          { class: 'text-gray-900' },
          {
            default: () => formatDate(row.expiry),
          }
        ),
    },
    {
      title: t('domainTransfer.eligibilityCheck.newExpiration'),
      key: 'newExpiry',
      render: row =>
        h(
          UITextSmMedium,
          { class: 'text-gray-900' },
          {
            default: () => formatDate(row.newExpiry),
          }
        ),
    },
    {
      title: t('domainTransfer.transferFee'),
      key: 'fee',
      render: row =>
        h(
          UITextSmMedium,
          { class: 'text-gray-900' },
          {
            default: () => `$${row.transferFee.toFixed(2)}`,
          }
        ),
    },
  ])

  const tableData = computed(() => {
    if (!domainInfo.value) return []

    return [
      {
        domain: props.domain,
        registrar: domainInfo.value.registrar,
        expiry: domainInfo.value.expiry,
        newExpiry: domainInfo.value.newExpiry,
        transferFee: domainInfo.value.transferFee,
      },
    ]
  })

  const formatDate = (dateString: string): string => {
    if (!dateString) return t('notAvailable')

    const date = new Date(dateString)
    return date.toLocaleDateString(resolvedLocale.value, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    })
  }

  const toggleUnavailabilityReason = (): void => {
    showReasonModal.value = !showReasonModal.value
  }

  const handleContinue = async (): Promise<void> => {
    if (!props.domainEligibility.transferrable) return

    loading.value = true

    try {
      // create a new transfer request
      const transferRequest = await TransferService.createTransferEntry({
        name: props.domain,
        locationId: props.locationId,
        registrar: domainInfo.value?.registrar || '',
      })

      if (transferRequest.data?.success) {
        emit('set-transfer-id', transferRequest.data?.id)
        emit('next-step')
      }
    } catch (err: any) {
      console.error('Error initiating domain transfer:', err)
      sendNotification({
        title: t('somethingWentWrongErrorMessage'),
        type: 'error',
      })
    } finally {
      loading.value = false
    }
  }

  const fetchRequestDomainInfo = async () => {
    try {
      isTableLoading.value = true
      const response = await fetchDomainInfo(props.domain)
      domainInfo.value = response
      emit('set-name-servers', response.nameServers)
    } catch (err: any) {
      console.error('Error fetching domain info:', err)
    } finally {
      isTableLoading.value = false
    }
  }

  const handleNeedHelp = () => {
    window.open(
      'https://help.leadconnectorhq.com/support/solutions/articles/155000005315-domain-transfer-in-and-eligibility-check',
      '_blank'
    )
  }

  onMounted(() => {
    if (props.domainEligibility?.transferrable) {
      changeQueryParams('transferDomainStep2')
      fetchRequestDomainInfo()
    } else {
      resetQueryParams()
    }
  })
</script>

<template>
  <div>
    <UICard class="eligibility-check-step" data-testid="eligibility-check-step">
      <div>
        <!-- Header -->
        <div class="mb-6 flex justify-between items-center">
          <UITextLgMedium tag="h2" class="text-gray-900" data-testid="eligibility-title">
            {{ t('domainTransfer.eligibilityCheck.title') }}
          </UITextLgMedium>
          <UIButton
            id="transfer-in-eligibility-check-need-help-btn"
            :text="true"
            @click="handleNeedHelp"
            data-testid="transfer-in-eligibility-check-help-button"
          >
            <HelpCircleIcon class="w-4 h-4 text-gray-600 mr-1" />
            <UITextSmMedium class="text-gray-600">
              {{ t('domainTransfer.needHelp') }}
            </UITextSmMedium>
          </UIButton>
        </div>

        <div>
          <!-- Eligibility Check Result -->
          <div class="mb-6">
            <!-- Eligible Case -->
            <div v-if="props.domainEligibility.transferrable" class="space-y-3" data-testid="eligibility-success">
              <div class="flex items-center gap-2">
                <CheckCircleIcon class="w-5 h-5 text-green-600" />
                <UITextMdMedium class="text-gray-800">
                  {{ t('domainTransfer.eligibilityCheck.availableForTransfer') }}
                </UITextMdMedium>
              </div>

              <UIAlert id="domain-eligibility-info" type="info" class="mb-4" :closable="false" data-testid="eligibility-info-alert">
                <template #content>
                  <UITextSmMedium>
                    <span
                      v-html="
                        t('domainTransfer.eligibilityCheck.noSubscriptionTimeLost', {
                          startTag: '<strong>',
                          endTag: '</strong>',
                        })
                      "
                    ></span>
                  </UITextSmMedium>
                </template>
              </UIAlert>

              <!-- Domain Info Table -->
              <div class="mb-6">
                <UITable
                  id="domain-eligibility-table"
                  :columns="tableColumns"
                  :data="tableData"
                  :hide-footer="true"
                  :enableTextSearch="false"
                  :striped="false"
                  :loading="isTableLoading"
                  data-testid="eligibility-table"
                />
              </div>
            </div>

            <!-- Ineligible Case -->
            <div v-else class="space-y-3" data-testid="eligibility-failure">
              <div class="flex items-start">
                <div class="flex gap-2">
                  <XCircleIcon class="w-6 h-6 stroke-white fill-gray-400" />
                  <div class="flex flex-col">
                    <UITextMdMedium class="text-gray-700">
                      {{ t('domainTransfer.eligibilityCheck.unavailableForTransfer') }}
                    </UITextMdMedium>
                    <UIButton
                      id="domain-transfer-show-reason"
                      text
                      @click="toggleUnavailabilityReason"
                      class="text-blue-600 p-0 underline"
                      data-testid="show-reason-button"
                    >
                      <UITextSmMedium class="font-semibold">
                        {{ t('domainTransfer.eligibilityCheck.showReason') }}
                      </UITextSmMedium>
                    </UIButton>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- Footer -->
        <div class="flex justify-end gap-3 mt-6" data-testid="eligibility-actions">
          <UIButton id="domain-transfer-back-button" type="default" @click="emit('prev-step')" data-testid="eligibility-back-button">
            <UITextSmMedium class="font-semibold">{{ t('domainTransfer.back') }}</UITextSmMedium>
          </UIButton>

          <UIButton
            id="domain-transfer-continue-button"
            type="primary"
            @click="handleContinue"
            :loading="loading || isTableLoading"
            :disabled="!props.domainEligibility.transferrable"
            :class="{
              'opacity-50 cursor-not-allowed': !props.domainEligibility.transferrable,
            }"
            data-testid="eligibility-continue-button"
          >
            <UITextSmMedium class="font-semibold">{{ t('continue') }}</UITextSmMedium>
          </UIButton>
        </div>
      </div>
    </UICard>

    <!-- Transfer-In Benefits Tabs Section -->
    <TransferInBenefitsTabs v-if="props.domainEligibility.transferrable" />

    <!-- Unavailability Reason Modal -->
    <UnavailabilityReasonModal
      v-model:show="showReasonModal"
      :domain="domain"
      :unavailability-reason="props.domainEligibility.unAvailabilityReason"
      :domainRegistrationDate="props.domainEligibility.domainRegistrationDate"
      data-testid="unavailability-reason-modal"
    />
  </div>
</template>
<style scoped></style>
