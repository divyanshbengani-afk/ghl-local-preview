<script name="DomainAuthorization" setup lang="ts">
import { useRecordConflicts } from '@/composition/useRecordConflicts'
import { useVerification } from '@/composition/useVerification'
import {
  CONFLICT_TYPES,
  DomainConnectConfigurationInterface,
  RecordTableInterface,
  TEMPLATE_LOOKUP,
} from '@/types'
import {
  getAnotherProduct,
  goToDomainSettings as goToDomainSettingsUtil,
} from '@/utility'
import { CheckIcon } from '@gohighlevel/ghl-icons/24/outline'
import {
  UIAlert,
  UIButton,
  UICollapse,
  UICollapseItem,
  UITextMdMedium,
  UITextSmRegular,
} from '@gohighlevel/ghl-ui'
import { computed, inject, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useVueI18n } from '../../plugin/vue-i18n'
import DomainConnectRecordTable from './DomainConnectRecordTable.vue'
import HelpDocLink from './HelpDocLink.vue'

const t = useVueI18n()
const props = defineProps<{
  configuration: DomainConnectConfigurationInterface
  template: TEMPLATE_LOOKUP
  domainId: string
  domain: string
  subDomainValue?: string
  recordTableData: RecordTableInterface[]
  domainPreCheckResult: {
    conflict: boolean
    message: string
    helpDocLink: string
    conflictingProduct: string
    fullDomain: string
    conflictType: string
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
  addOrDeleteRecordList,
  isLoading: isRecordConflictCheckLoading,
  addOrDeleteDNSRecords,
  showConflictWarning,
  fetchConflictingRecords,
} = useRecordConflicts(props)

const {
  isErrorVerifyingDomain,
  isLoading: isVerifyingDomainLoading,
  onAuthorized,
  onReceivedConfirmation,
} = useVerification()

const addRecord = async () => {
  try {
    isVerifyingDomainLoading.value = true
    if (!props.recordTableData.length && !isRecordConflictCheckLoading.value) {
      return
    }
    await addOrDeleteDNSRecords()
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
  } catch (e) {
    isVerifyingDomainLoading.value = false
    console.error(e)
    // reset state
    await fetchConflictingRecords()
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

onMounted(async () => {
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
      } else {
        // reset state
        fetchConflictingRecords()
      }
    }
  )
})

onUnmounted(() => {
  emitter.off('onReceiveDomainConnectConfirmation')
})
</script>

<template>
  <div class="w-full pt-3 pb-3" data-testid="domain-connect-authorization">
    <div
      class="flex items-center justify-between px-6 py-4 rounded-xl bg-gray-50"
      data-testid="authorization-status"
      role="status"
      aria-live="polite"
    >
      <div>
        <UITextMdMedium class="flex items-center gap-1"
          >{{ t('alreadyAuthorized') }}
          <CheckIcon
            class="w-6 h-6 p-1 rounded-full stroke-2 stroke-success-500 bg-success-200"
            aria-hidden="true"
        /></UITextMdMedium>
        <UITextSmRegular>{{
          t('authorizedDomainRecordDescription')
        }}</UITextSmRegular>
      </div>
      <img
        :alt="t('networkIconAltText')"
        role="presentation"
        src="../../../assets/svg/network.svg"
        width="72"
        height="72"
        data-testid="network-icon"
      />
    </div>
  </div>
  <div class="flex flex-col gap-5">
    <UICollapse arrow-placement="right">
      <UICollapseItem
        :title="t('expandRecordTitle')"
        name="expandRecord"
        id="1"
        data-testid="expand-records-section"
      >
        <DomainConnectRecordTable :recordTableData="recordTableData" />
      </UICollapseItem>
    </UICollapse>

    <UICollapse
      arrow-placement="right"
      v-if="addOrDeleteRecordList?.deleteList?.length"
      :expanded-names="['conflictRecords']"
    >
      <UICollapseItem
        :title="t('conflictRecordTitle')"
        name="conflictRecords"
        id="1"
        data-testid="conflict-records-section"
      >
        <DomainConnectRecordTable
          :recordTableData="addOrDeleteRecordList.deleteList"
        />
      </UICollapseItem>
    </UICollapse>
  </div>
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
  <div class="mt-3" v-if="isErrorVerifyingDomain.state || showConflictWarning">
    <UIAlert
      id="recordConflictError"
      v-if="
        showConflictWarning &&
        domainPreCheckResult?.conflictType !==
          CONFLICT_TYPES.CONFLICTING_PRODUCT
      "
      :type="'error'"
      :closable="false"
      data-testid="record-conflict-alert"
      role="alert"
    >
      <template #content>
        {{ t('conflictRecordMessage') }}
      </template>
    </UIAlert>
    <UIAlert
      v-if="isErrorVerifyingDomain.state"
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
  <div class="mt-8 -mx-6 border-t-2">
    <div class="flex items-center justify-end gap-3 px-6 pt-6">
      <UIButton
        id="back"
        :disabled="isVerifyingDomainLoading"
        @click="$emit('resetState')"
        data-testid="back-button"
        :aria-label="t('goBackToPreviousStepAriaLabel')"
        >{{ t('back') }}</UIButton
      >
      <UIButton
        :disabled="
          isRecordConflictCheckLoading || domainPreCheckResult.conflict
        "
        :loading="isVerifyingDomainLoading"
        :circle="false"
        @click="addRecord"
        id="addedRecord"
        type="primary"
        data-testid="add-records-button"
        :aria-label="t('addDnsRecordsAriaLabel')"
      >
        {{ t('addRecords') }}
      </UIButton>
    </div>
  </div>
</template>

<style scoped></style>
