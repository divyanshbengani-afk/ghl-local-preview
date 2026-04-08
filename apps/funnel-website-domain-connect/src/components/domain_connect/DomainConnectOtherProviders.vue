<script name="DomainConnectOtherProviders" setup lang="ts">
import { useVerification } from '@/composition/useVerification'
import {
  CONFLICT_TYPES,
  DomainConnectConfigurationInterface,
  RecordTableInterface,
  TEMPLATE_LOOKUP,
} from '@/types'
import {
  getAnotherProduct,
  getHelpVideoLink,
  goToDomainSettings as goToDomainSettingsUtil,
} from '@/utility'
import { PlaySquareIcon } from '@gohighlevel/ghl-icons/24/outline'
import {
  UIAlert,
  UIButton,
  UITextLgMedium,
  UITextSmMedium,
} from '@gohighlevel/ghl-ui'
import { computed, inject, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useVueI18n } from '../../plugin/vue-i18n'
import DomainConnectRecordTable from './DomainConnectRecordTable.vue'
import HelpDocLink from './HelpDocLink.vue'

const t = useVueI18n()

const props = defineProps<{
  configuration: DomainConnectConfigurationInterface
  domain: string
  template: TEMPLATE_LOOKUP
  subDomainValue?: string
  recordTableData: RecordTableInterface[]
  domainPreCheckResult: {
    conflict: boolean
    message: string
    helpDocLink: string
    conflictType: string
    conflictingProduct: string
    fullDomain: string
    connectedToOtherLocation: boolean
  }
}>()

const emit = defineEmits<{
  (e: 'closeModal'): void
  (e: 'resetState'): void
}>()

const emitter = inject<any>('emitter')
const router = useRouter()
const route = useRoute()
const {
  isErrorVerifyingDomain,
  isLoading,
  onAuthorized,
  onReceivedConfirmation,
} = useVerification()

const verifyDomain = () => {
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
})
</script>

<template>
  <UITextLgMedium
    class="py-3 font-semibold"
    role="heading"
    aria-level="2"
    data-testid="other-provider-heading"
    >{{ t('otherProviderHeading') }}</UITextLgMedium
  >
  <DomainConnectRecordTable :recordTableData="recordTableData" />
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
      <template v-if="isErrorVerifyingDomain.errorMessage" #content>
        {{ isErrorVerifyingDomain.errorMessage }}
      </template>
      <template v-if="isErrorVerifyingDomain.helpDocLink" #actions>
        <HelpDocLink :href="isErrorVerifyingDomain.helpDocLink" />
      </template>
    </UIAlert>
  </div>
  <div class="mt-3" v-else-if="!isErrorVerifyingDomain.state && isLoading">
    <UIAlert
      id="verifyingDomainWarning"
      :type="'warning'"
      data-testid="verifying-domain-warning"
      role="alert"
    >
      <template #title>{{ t('verifyDomainWarningTitle') }}</template>
    </UIAlert>
  </div>
  <div class="mt-8 -mx-6 border-t-2">
    <div class="flex items-center justify-between px-6 pt-6">
      <a
        style="all: initial; cursor: pointer"
        :href="getHelpVideoLink(configuration.team)"
        target="_blank"
        data-testid="help-video-link"
        :aria-label="t('helpVideoLinkAriaLabel')"
      >
        <UITextSmMedium class="flex gap-2"
          ><PlaySquareIcon class="w-5" aria-hidden="true" />{{
            t('helpVideoLabel')
          }}</UITextSmMedium
        >
      </a>

      <div class="flex items-center gap-3">
        <UIButton
          @click="$emit('resetState')"
          id="back"
          :disabled="isLoading"
          data-testid="back-button"
          :aria-label="t('goBackToPreviousStepAriaLabel')"
          >{{ t('back') }}</UIButton
        >
        <UIButton
          :disabled="!recordTableData.length || domainPreCheckResult.conflict"
          :loading="isLoading"
          @click="verifyDomain"
          id="addedRecord"
          type="primary"
          data-testid="verify-records-button"
          :aria-label="isLoading ? t('verifyingRecords') : t('verifyRecords')"
        >
          {{ t('verifyRecords') }}
        </UIButton>
      </div>
    </div>
  </div>
</template>

<style scoped></style>
