<script name="DomainAuthorization" setup lang="ts">
import { useVerification } from '@/composition/useVerification'
import {
  CONFLICT_TYPES,
  DOMAIN_CONNECT_PROVIDERS,
  DomainConnectConfigurationInterface,
  RecordTableInterface,
  TEMPLATE_LOOKUP,
} from '@/types'
import {
  getAnotherProduct,
  goToDomainSettings as goToDomainSettingsUtil,
} from '@/utility'
import { RefreshCcw03Icon } from '@gohighlevel/ghl-icons/24/outline'
import {
  UIAlert,
  UIButton,
  UICollapse,
  UICollapseItem,
  UITextLgMedium,
} from '@gohighlevel/ghl-ui'
import { computed, inject, onMounted, onUnmounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useVueI18n } from '../../plugin/vue-i18n'
import DomainConnectRecordTable from './DomainConnectRecordTable.vue'
import HelpDocLink from './HelpDocLink.vue'
const t = useVueI18n()
const props = defineProps<{
  provider: DOMAIN_CONNECT_PROVIDERS
  configuration: DomainConnectConfigurationInterface
  template: TEMPLATE_LOOKUP
  domain: string
  authorizeUrl: string
  subDomainValue?: string
  recordTableData: RecordTableInterface[]
  domainPreCheckResult: {
    conflict: boolean
    message: string
    helpDocLink: string
    connectedToOtherLocation?: boolean
    conflictType: string
    conflictingProduct: string
    fullDomain: string
  }
}>()

const emit = defineEmits<{
  (e: 'closeModal'): void
  (e: 'resetState'): void
}>()

const isCompleted = ref(false)
const emitter = inject<any>('emitter')
const timer = ref()
const router = useRouter()
const route = useRoute()

const {
  isErrorVerifyingDomain,
  isLoading,
  onAuthorized,
  onReceivedConfirmation,
} = useVerification()

const addRecord = async () => {
  if (isCompleted.value) {
    onAuthorized(
      {
        domain: props.domain,
        addRootOrWWW: props.configuration.addRootOrWWW,
        subdomain: props.subDomainValue,
        template: props.template,
        team: props.configuration.team,
      },
      props.configuration.migrateDomain
    )
  } else {
    isLoading.value = true
    const newWindow = window.open(props.authorizeUrl, '_blank')
    if (newWindow) {
      const checkWindowClosed = () => {
        if (newWindow.closed && isLoading.value && !isCompleted.value) {
          isLoading.value = false
          isCompleted.value = true
          onAuthorized(
            {
              domain: props.domain,
              addRootOrWWW: props.configuration.addRootOrWWW,
              subdomain: props.subDomainValue,
              template: props.template,
              team: props.configuration.team,
            },
            props.configuration.migrateDomain
          )
        } else {
          timer.value = setTimeout(checkWindowClosed, 2000) // check every 2sec
        }
      }
      checkWindowClosed()
    }
  }
}

const anotherProduct = computed(() =>
  getAnotherProduct(props.domainPreCheckResult?.conflictingProduct)
)

const goToDomainSettings = () => {
  goToDomainSettingsUtil(
    router,
    Array.isArray(route.params.location_id)
      ? String(route.params.location_id[0])
      : String(route.params.location_id)
  )
}

onMounted(() => {
  emitter.on(
    'onReceiveDomainConnectConfirmation',
    (payload: {
      flag: boolean
      errorMessage?: string
      helpDocLink?: string
    }) => {
      onReceivedConfirmation(payload)
      if (payload.flag) {
        emitter.off('onReceiveDomainConnectConfirmation')
        emit('closeModal')
      }
    }
  )
})

onUnmounted(() => {
  emitter.off('onReceiveDomainConnectConfirmation')
  if (timer.value) {
    clearTimeout(timer.value)
  }
})
</script>

<template>
  <UITextLgMedium class="py-3 font-semibold" role="heading" aria-level="2">{{
    t('domainProviderTitle')
  }}</UITextLgMedium>
  <div
    class="flex justify-center pt-3 pb-5"
    data-testid="provider-logo-container"
  >
    <img
      v-if="provider === DOMAIN_CONNECT_PROVIDERS.GOOGLE_DOMAIN"
      :alt="t('googleDomainAltText')"
      src="../../../assets/svg/google.svg"
      width="300"
      height="300"
      data-testid="google-domain-logo"
      role="img"
    />
    <img
      v-else-if="provider === DOMAIN_CONNECT_PROVIDERS.GO_DADDY"
      :alt="t('goDaddyAltText')"
      src="../../../assets/svg/godaddy.svg"
      width="300"
      height="300"
      data-testid="godaddy-logo"
      role="img"
    />
    <img
      v-else-if="provider === DOMAIN_CONNECT_PROVIDERS.CLOUDFLARE"
      :alt="t('cloudflareAltText')"
      src="../../../assets/svg/cloudflare.svg"
      width="300"
      height="300"
      data-testid="cloudflare-logo"
      role="img"
    />
    <img
      v-else-if="provider === DOMAIN_CONNECT_PROVIDERS.IONOS"
      :alt="t('ionosAltText')"
      src="../../../assets/svg/ionos.svg"
      width="300"
      height="300"
      data-testid="ionos-logo"
      role="img"
    />
  </div>
  <UICollapse arrow-placement="right">
    <UICollapseItem
      :title="t('expandRecordTitle')"
      name="expandRecord"
      id="1"
      data-testid="expand-records-section"
      role="region"
      aria-expanded="false"
    >
      <DomainConnectRecordTable :recordTableData="recordTableData" />
    </UICollapseItem>
  </UICollapse>
  <div class="mt-3" v-if="domainPreCheckResult.conflict">
    <UIAlert
      :closable="false"
      id="domainConflictError"
      :type="'error'"
      data-testid="domain-conflict-alert"
      role="alert"
    >
      <template
        v-if="
          domainPreCheckResult?.conflictType ===
          CONFLICT_TYPES.CONFLICTING_PRODUCT
        "
        #title
        ><span class="text-error-600 font-semibold">{{
          t('conflictingProductHeading')
        }}</span></template
      >
      <template #content
        ><span
          class="text-error-600"
          :class="
            domainPreCheckResult?.conflictType ===
            CONFLICT_TYPES.CONFLICTING_PRODUCT
              ? 'font-normal'
              : 'font-semibold'
          "
          >{{
            t(`conflictCopy.${domainPreCheckResult?.conflictType}`, {
              domain: domainPreCheckResult?.fullDomain,
              anotherProduct: anotherProduct,
            }) + ' '
          }}</span
        >
        <span
          v-if="
            domainPreCheckResult?.conflictType ===
              CONFLICT_TYPES.CONFLICTING_PRODUCT &&
            !domainPreCheckResult?.connectedToOtherLocation
          "
          class="!text-error-600 font-semibold cursor-pointer !underline !underline-offset-[2px]"
          @click="goToDomainSettings"
          >{{ t('here') }}</span
        >
      </template>
      <template v-if="domainPreCheckResult?.helpDocLink" #actions>
        <HelpDocLink :href="domainPreCheckResult.helpDocLink" />
      </template>
    </UIAlert>
  </div>
  <div class="mt-3" v-if="isErrorVerifyingDomain.state">
    <UIAlert
      id="verifyDomainError"
      :type="'error'"
      data-testid="verify-domain-error-alert"
      role="alert"
    >
      <template #title
        ><span class="text-error-600 font-semibold">{{
          t('verifyDomainErrorTitle')
        }}</span></template
      >
      <template v-if="isErrorVerifyingDomain.errorMessage" #content
        >{{ isErrorVerifyingDomain.errorMessage }}
      </template>
      <template v-if="isErrorVerifyingDomain.helpDocLink" #actions>
        <HelpDocLink :href="isErrorVerifyingDomain.helpDocLink" />
      </template>
    </UIAlert>
  </div>
  <div
    class="mt-3"
    v-else-if="!isErrorVerifyingDomain.state && isLoading && isCompleted"
  >
    <UIAlert
      id="verifyingDomainWarning"
      :type="'warning'"
      data-testid="verifying-domain-warning"
      role="alert"
    >
      <template #title>{{ t('verifyDomainWarningTitle') }}</template>
    </UIAlert>
  </div>
  <div
    class="mt-3"
    v-else-if="!isErrorVerifyingDomain.state && isLoading && !isCompleted"
  >
    <UIAlert
      id="verifyingDomainInfo"
      :type="'info'"
      data-testid="verifying-domain-info"
      role="alert"
    >
      <template #title>{{ t('verifyDomainInfoTitle') }}</template>
    </UIAlert>
  </div>
  <div class="mt-8 -mx-6 border-t-2">
    <div class="flex items-center justify-end gap-3 px-6 pt-6">
      <UIButton
        id="back"
        :disabled="isLoading"
        @click="$emit('resetState')"
        data-testid="back-button"
        :aria-label="t('goBackToPreviousStepAriaLabel')"
        >{{ t('back') }}</UIButton
      >
      <UIButton
        :loading="isLoading"
        :circle="false"
        @click="addRecord"
        :disabled="domainPreCheckResult.conflict"
        id="addedRecord"
        type="primary"
        data-testid="authorize-domain-button"
        :aria-label="
          isLoading
            ? t('authorizing')
            : isCompleted
            ? t('tryAgain')
            : t('authorizeDomain')
        "
      >
        {{
          isLoading
            ? t('authorizing')
            : isCompleted
            ? t('tryAgain')
            : t('authorizeDomain')
        }}
        <RefreshCcw03Icon
          v-if="isCompleted && !isLoading"
          class="w-4 h-4 ml-2"
          aria-hidden="true"
        />
      </UIButton>
    </div>
  </div>
</template>

<style scoped></style>
