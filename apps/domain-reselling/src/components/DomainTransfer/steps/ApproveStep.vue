<script setup lang="ts">
import { useDomainTransfer } from '@/composition/useDomainTransfer'
import { useVueI18n } from '@/plugin/vue-i18n'
import {
  DOMAIN_TRANSFER_STATUS,
  TransferService,
} from '@/service/DomainTransferService'
import {
  AlertCircleIcon,
  CheckCircleIcon,
  HelpCircleIcon,
  Hourglass03Icon,
  LinkExternal01Icon,
  XCloseIcon,
} from '@gohighlevel/ghl-icons/24/outline'
import {
  UIAlert,
  UIButton,
  UICard,
  UITable,
  UITag,
  UITextLgMedium,
  UITextMdMedium,
  UITextSmMedium,
} from '@gohighlevel/ghl-ui'
import { throttle } from 'lodash'
import { computed, h, onBeforeUnmount, onMounted, ref, shallowRef } from 'vue'

const t = useVueI18n()

const status = ref<DOMAIN_TRANSFER_STATUS>(
  DOMAIN_TRANSFER_STATUS.TRANSFER_PENDING
)

const emit = defineEmits<{
  (e: 'dashboard-view'): void
}>()

const props = defineProps<{
  domain: string
  transferId: string
  locationId: string
}>()

// Separate loading states for different operations
const isTableLoading = ref(false)
const isRefreshLoading = ref(false)
const cooldownTimeRemaining = ref(0)
const COOLDOWN_PERIOD = 10000 // 10 seconds
const registrar = ref<string>('')
const registrarLink = ref<string>('')
const { changeQueryParams, fetchDomainInfo } = useDomainTransfer()

// Cache DOM element references
let countdownInterval: ReturnType<typeof setInterval> | null = null

// More efficient status config computation
const statusConfig = computed(() => {
  const currentStatus = status.value
  const currentRegistrar = registrar.value

  if (currentStatus === DOMAIN_TRANSFER_STATUS.TRANSFER_REJECTED) {
    return {
      badgeType: 'error',
      icon: XCloseIcon,
      text: t('domainTransfer.statusRejected'),
      action: null,
      showRefresh: true,
      refreshDisabled: true,
    }
  } else if (currentStatus === DOMAIN_TRANSFER_STATUS.REGISTRATION_ACTIVE) {
    return {
      badgeType: 'success',
      icon: CheckCircleIcon,
      text: t('domainTransfer.statusSuccessful'),
      action: {
        label: t('domainTransfer.manage'),
        href: '#',
        external: false,
        color: 'primary',
      },
      showRefresh: true,
      refreshDisabled: true,
    }
  } else if (currentStatus === DOMAIN_TRANSFER_STATUS.TRANSFER_FAILED) {
    return {
      badgeType: 'error',
      icon: XCloseIcon,
      text: t('domainTransfer.statusFailed'),
      action: {
        label: t('domainTransfer.statusFailedDescription'),
        href: '#',
        external: false,
        color: 'primary',
      },
      showRefresh: true,
      refreshDisabled: true,
    }
  } else {
    return {
      badgeType: 'warning',
      icon: Hourglass03Icon,
      text: t('domainTransfer.statusPending'),
      action: {
        label: registrar.value
          ? t('domainTransfer.approveAt', { domain: currentRegistrar })
          : t('domainTransfer.steps.approve'),
        href: registrarLink.value,
        external: true,
        color: 'primary',
      },
      showRefresh: true,
      refreshDisabled: false,
    }
  }
})

// Computed property for refresh button text to avoid re-renders
const refreshButtonText = computed(() => {
  if (isRefreshLoading.value) {
    return t('domainTransfer.refreshStatus')
  }

  if (cooldownTimeRemaining.value > 0) {
    return `${t('domainTransfer.refreshStatus')} (${
      cooldownTimeRemaining.value
    }s)`
  }

  return t('domainTransfer.refreshStatus')
})

// Use shallowRef for table columns to prevent unnecessary reactivity
const tableColumns = shallowRef([
  {
    title: t('domain'),
    key: 'domain',
    width: '30%',
    render: (row: any) =>
      h(
        UITextMdMedium,
        { class: 'text-gray-900' },
        {
          default: () => row.domain,
        }
      ),
  },
  {
    title: t('domainTransfer.transferStatus'),
    key: 'status',
    width: '30%',
    render: (row: any) =>
      h(
        UITag,
        {
          id: 'status-badge',
          type: row.status.badgeType,
        },
        {
          default: () => row.status.text,
          icon: () => h(row.status.icon, { class: 'w-4 h-4' }),
        }
      ),
  },
  {
    title: t('actionRequired'),
    key: 'action',
    width: '50%',
    render: (row: any) => {
      if (!row.action) {
        return h(
          UITextMdMedium,
          {},
          {
            default: () => '-',
          }
        )
      }
      if (row.status.text == t('domainTransfer.statusFailed')) {
        return h(
          UITextSmMedium,
          {
            class: 'text-gray-900',
          },
          {
            default: () => row.action.label,
          }
        )
      }
      return h(
        'a',
        {
          href: row.action.href,
          class:
            'text-blue-600 font-medium flex items-center gap-1 hover:underline',
          target: row.action.external ? '_blank' : undefined,
          rel: row.action.external ? 'noopener' : undefined,
        },
        [
          h(
            UITextSmMedium,
            {
              class: 'text-blue-600 flex items-center gap-1',
            },
            {
              default: () => [
                h(
                  UITextSmMedium,
                  {
                    class: 'underline',
                  },
                  { default: () => row.action.label }
                ),
                row.action.external &&
                  h(LinkExternal01Icon, {
                    class: 'w-4 h-4',
                  }),
              ],
            }
          ),
        ]
      )
    },
  },
])

const tableData = computed(() => [
  {
    domain: props.domain,
    status: statusConfig.value,
    action: statusConfig.value.action,
  },
])

function onHelp() {
  window.open(
    'https://help.leadconnectorhq.com/support/solutions/articles/155000005326-domain-transfer-in-approve-transfer',
    '_blank'
  )
}

function onBack() {
  emit('dashboard-view')
}

// Create a single cached instance of the transfer service call
const refreshTransferStatus = async () => {
  // Skip if already refreshing or in cooldown
  if (isRefreshLoading.value || cooldownTimeRemaining.value > 0) return

  try {
    isRefreshLoading.value = true

    // Use a local variable to capture response before setting reactive state
    const response = await TransferService.refreshTransferStatus(
      props.transferId
    )

    // Update state only when we have a valid response
    if (response?.data) {
      status.value = response.data.state
    }
  } catch (error: any) {
    console.error('Error refreshing transfer status:', error)
  } finally {
    isRefreshLoading.value = false

    // Start cooldown AFTER loading is complete - only for manual refresh
    cooldownTimeRemaining.value = Math.floor(COOLDOWN_PERIOD / 1000)
  }
}

// Create a single memoized instance of the throttled function
const throttledRefresh = throttle(refreshTransferStatus, COOLDOWN_PERIOD, {
  leading: true,
  trailing: false,
})

// More efficient cleanup
const cleanup = () => {
  if (countdownInterval) {
    clearInterval(countdownInterval)
    countdownInterval = null
  }
}

// Handle countdown timer with improved cleanup
const startCountdownInterval = () => {
  // Clean up existing interval if it exists
  cleanup()

  countdownInterval = setInterval(() => {
    if (cooldownTimeRemaining.value > 0) {
      cooldownTimeRemaining.value--
    }
  }, 1000)
}

// Improved component lifecycle
onBeforeUnmount(() => {
  cleanup()
})

// Exposed refresh function
const onRefresh = () => {
  // Only call the throttled refresh function if not in cooldown and not loading
  if (!isRefreshLoading.value && cooldownTimeRemaining.value === 0) {
    throttledRefresh()
  }
}

// Optimized data initialization function with error handling and state cleanup
async function initializeData() {
  try {
    isTableLoading.value = true

    // Create an array of promises for concurrent fetching
    const promises = [
      fetchDomainInfo(props.domain),
      TransferService.getTransferEntryDetails(props.transferId),
    ]

    // Await all promises together and handle the responses
    const [domainInfoResponse, transferEntryDetailsResponse] =
      await Promise.all(promises)

    if (
      transferEntryDetailsResponse &&
      'data' in transferEntryDetailsResponse
    ) {
      status.value = transferEntryDetailsResponse.data.status
      if (transferEntryDetailsResponse.data.transferRejectedEarlier) {
        // If transfer was initiated less than 2 minutes ago, set cooldown timer to 120 seconds
        if (
          transferEntryDetailsResponse.data.transferInitiatedAt &&
          new Date(
            transferEntryDetailsResponse.data.transferInitiatedAt
          ).getTime() >
            Date.now() - 2 * 60 * 1000
        ) {
          cooldownTimeRemaining.value = 120
        } else {
          refreshTransferStatus()
        }
      }
    }

    if (domainInfoResponse && 'registrar' in domainInfoResponse) {
      const registrarName = domainInfoResponse.registrar?.trim()
      registrar.value =
        registrarName && registrarName.toUpperCase() !== 'N/A'
          ? registrarName
          : ''
      registrarLink.value = domainInfoResponse.registrarLink
    }
  } catch (err: any) {
    console.error('Error initializing data:', err)
    // We could add a retry mechanism here if needed
  } finally {
    isTableLoading.value = false
  }
}

const isRegistrarGoDaddy = computed(() => {
  const regName = registrar.value.toLowerCase().trim().replace(/\s+/g, '')
  return regName === 'godaddy' || registrarLink.value.includes('godaddy')
})

const isRegistrarNA = computed(() => {
  const registrarName = registrar.value?.trim()
  return !registrarName || registrarName.toUpperCase() === 'N/A'
})

onMounted(async () => {
  await initializeData()
  changeQueryParams('transferDomainStep5')
  startCountdownInterval()
})
</script>

<template>
  <div>
    <UICard aria-labelledby="approve-step-title">
      <div class="flex justify-between items-center">
        <UITextLgMedium
          id="approve-step-title"
          class="text-gray-900"
          data-testid="approve-step-title"
          v-once
          >{{ t('domainTransfer.steps.approve') }}</UITextLgMedium
        >

        <UIButton
          id="dns-need-help-btn"
          :text="true"
          @click="onHelp"
          data-testid="approve-help-button"
        >
          <HelpCircleIcon class="w-4 h-4 text-gray-600 mr-1" />
          <UITextSmMedium class="text-gray-600">
            {{ t('domainTransfer.needHelp') }}
          </UITextSmMedium>
        </UIButton>
      </div>
      <div class="pb-2 pt-4">
        <div
          class="mb-6"
          v-if="
            status !== DOMAIN_TRANSFER_STATUS.REGISTRATION_ACTIVE &&
            status !== DOMAIN_TRANSFER_STATUS.TRANSFER_REJECTED
          "
          data-testid="approve-alert-container"
        >
          <UIAlert
            id="approve-step-alert"
            type="default"
            data-testid="approve-step-alert"
            role="status"
          >
            <template #content>
              <UITextSmMedium class="text-gray-700">
                {{ t('domainTransfer.approveDescription') }}
                <a
                  href="https://help.leadconnectorhq.com/support/solutions/articles/155000005326-domain-transfer-in-approve-transfer"
                  target="_blank"
                  data-testid="approve-help-link"
                  :aria-label="
                    t('domainTransfer.approveStep.learnMoreAriaLabel')
                  "
                  ><UITextSmMedium
                    class="text-blue-600 underline inline-block"
                    >{{ t('domainTransfer.here') }}</UITextSmMedium
                  ></a
                >
              </UITextSmMedium>
            </template>
          </UIAlert>
          <div
            v-if="isRegistrarGoDaddy || isRegistrarNA"
            class="flex items-center mt-2 gap-2 border border-warning-300 rounded-xl bg-warning-25 p-[16px]"
          >
            <div class="flex self-start">
              <AlertCircleIcon class="w-5 h-5 text-warning-600" />
            </div>
            <div class="flex self-start">
              <UITextSmMedium class="text-warning-700 font-semibold">
                {{
                  isRegistrarGoDaddy
                    ? t('domainTransfer.godaddyAlertMsg')
                    : t('domainTransfer.registrarNAAlertMsg')
                }}
              </UITextSmMedium>
            </div>
          </div>
        </div>
        <UITable
          id="approve-step-table"
          :columns="tableColumns"
          :data="tableData"
          :hide-footer="true"
          :enableTextSearch="false"
          :loading="isTableLoading || isRefreshLoading"
          class="mb-8"
          data-testid="approve-step-table"
          :aria-label="t('domainTransfer.approveStep.tableAriaLabel')"
        />
        <div
          class="flex justify-end gap-3 mt-8"
          data-testid="approve-actions"
          role="group"
          :aria-label="t('domainTransfer.approveStep.actionsAriaLabel')"
        >
          <UIButton
            id="back-btn"
            type="default"
            @click="onBack"
            data-testid="back-to-dashboard-btn"
            >{{ t('domainTransfer.backToDashboard') }}</UIButton
          >
          <UIButton
            id="refresh-btn"
            type="primary"
            :disabled="
              statusConfig.refreshDisabled ||
              isTableLoading ||
              isRefreshLoading ||
              cooldownTimeRemaining > 0
            "
            :loading="isRefreshLoading"
            @click="onRefresh"
            data-testid="refresh-status-btn"
            :aria-label="refreshButtonText"
          >
            {{ refreshButtonText }}
          </UIButton>
        </div>
      </div>
    </UICard>
  </div>
</template>

<style scoped></style>
