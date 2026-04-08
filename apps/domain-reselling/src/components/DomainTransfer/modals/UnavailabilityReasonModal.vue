<script setup lang="ts">
import { useDomainTransfer } from '@/composition/useDomainTransfer';
import { useVueI18n } from '@/plugin/vue-i18n';
import { DOMAIN_TRANSFER_UNAVAILABILITY_REASONS } from '@/types/domain';
import {
  UIButton,
  UIModal,
  UIModalContent,
  UIModalHeader,
  UITextSmMedium,
  UITextSmRegular
} from '@gohighlevel/ghl-ui';
import { getPublicSuffix } from 'tldts';
import { ref, watch } from 'vue';

const t = useVueI18n()
const props = defineProps<{
  show: boolean
  domain?: string
  unavailabilityReason?: DOMAIN_TRANSFER_UNAVAILABILITY_REASONS
  domainRegistrationDate?: string
}>()

const transferAvailableDate = ref('')
const { fetchDomainInfo } = useDomainTransfer()
const emit = defineEmits<{
  'update:show': [show: boolean]
}>()

const closeModal = () => {
  emit('update:show', false)
}

const fetchDomainTransferDate = async () => {
  try {
    const domainInfo = await fetchDomainInfo(props.domain)
    transferAvailableDate.value = addSixtyDays(domainInfo.registerDate)
  } catch (error) {
    console.error('Error fetching domain transfer date:', error)
  }
}

const addSixtyDays = (dateStr: string): string => {
  if(!dateStr) return '';
  const date = new Date(dateStr);
  
  // Add 60 days
  date.setDate(date.getDate() + 60);
  
  // Format to "D Month YYYY"
  const day = date.getDate();
  const month = date.toLocaleString('default', { month: 'long' }); // Full month name
  const year = date.getFullYear();

  return `${day} ${month} ${year}`;
}

const extractTld = (input: string): string | null => {
  try {
    return `.${getPublicSuffix(input)}`;
  } catch {
    return null;
  }
}

const redirectToICANNWebsite = () => {
  window.open(
    'https://www.icann.org/resources/pages/name-holder-faqs-2017-10-10-en',
    '_blank'
  )
}

watch(() => props.show, (newShow) => {
  if (newShow) {
    if (
      props.domain &&
      props.unavailabilityReason ===
        DOMAIN_TRANSFER_UNAVAILABILITY_REASONS.TRANSFER_PROHIBITED_DOMAIN_OUTSIDE_TRANSFER_WINDOW
    ) {
      // Use provided registration date if available, otherwise fetch it
      if (props.domainRegistrationDate) {
        transferAvailableDate.value = addSixtyDays(props.domainRegistrationDate)
      } else {
        fetchDomainTransferDate()
      }
    }
  }
})
</script>

<template>
  <UIModal
    :show="show"
    @update:show="val => emit('update:show', val)"
    :width="548"
  >
    <template #header>
      <UIModalHeader
        id="unavailability-reason-modal-header"
        :title="t('domainTransfer.unavailabilityModal.title')"
        @close="closeModal"
      >
        <template #customDescription>
          <UITextSmMedium class="-mt-3 text-gray-600" v-if="domain">
            {{ domain }}
          </UITextSmMedium>
        </template>
      </UIModalHeader>
    </template>

    <UIModalContent>
      <div class="space-y-4">
        <div>
          <UITextSmMedium class="text-gray-900">
            <template
              v-if="
                unavailabilityReason ===
                DOMAIN_TRANSFER_UNAVAILABILITY_REASONS.TRANSFER_PROHIBITED_DOMAIN_OUTSIDE_TRANSFER_WINDOW
              "
            >
              {{ t('domainTransfer.unavailabilityModal.dayLockPrefix') }}
              <UIButton
                id="domain-transfer-unavailability-reason-button"
                class="primary-link"
                text
                @click="redirectToICANNWebsite"
                ><UITextSmMedium class="underline">
                  {{
                    t('domainTransfer.unavailabilityModal.icannPolicy')
                  }}
                </UITextSmMedium></UIButton
              >
              {{ t('domainTransfer.unavailabilityModal.dayLockSuffix') }}
            </template>
            <template v-else-if="unavailabilityReason === DOMAIN_TRANSFER_UNAVAILABILITY_REASONS.TRANSFER_PROHIBITED_DOMAIN_UNSUPPORTED || unavailabilityReason === DOMAIN_TRANSFER_UNAVAILABILITY_REASONS.UNSUPPORTED_TLD">
              {{
                extractTld(domain) + " " + t('domainTransfer.unavailabilityModal.extensionNotSupported') 
              }}
            </template>
            <template v-else-if="unavailabilityReason === DOMAIN_TRANSFER_UNAVAILABILITY_REASONS.TRANSFER_PROHIBITED_DOMAIN_ON_CLOUDFLARE">
              {{
                t('domainTransfer.unavailabilityModal.cloudflareRegistrarNotSupported')
              }}
            </template>
            <template v-else-if="unavailabilityReason === DOMAIN_TRANSFER_UNAVAILABILITY_REASONS.TRANSFER_PROHIBITED_REGISTRY_STATUS || unavailabilityReason === DOMAIN_TRANSFER_UNAVAILABILITY_REASONS.DOMAIN_TRANSFER_IN_PENDING_STATE">
              {{
                t('domainTransfer.unavailabilityModal.transferProhibitedByRegistrar')
              }}
            </template>
            <template v-else-if="unavailabilityReason === DOMAIN_TRANSFER_UNAVAILABILITY_REASONS.TRANSFER_PROHIBITED_DOMAIN_MAX_TERM">
              {{
                t('domainTransfer.unavailabilityModal.transferProhibitedByMaxTerm')
              }}
            </template>
            <template v-else-if="unavailabilityReason === DOMAIN_TRANSFER_UNAVAILABILITY_REASONS.UNKNOWN">
              {{
                t('domainTransfer.unavailabilityModal.unknownIssue')
              }}
            </template>
          </UITextSmMedium>
          <UITextSmRegular class="text-gray-500 mt-1">
            <template
              v-if="
                unavailabilityReason ===
                DOMAIN_TRANSFER_UNAVAILABILITY_REASONS.TRANSFER_PROHIBITED_DOMAIN_OUTSIDE_TRANSFER_WINDOW
              "
            >
              -> {{ t('domainTransfer.unavailabilityModal.newRegistration')
              }}<br />
              ->
              {{
                t(
                  'domainTransfer.unavailabilityModal.transferFromAnotherRegistrar'
                )
              }}<br />
              ->
              {{ t('domainTransfer.unavailabilityModal.registrantChanges') }}
            </template>
            <template
              v-if="
                unavailabilityReason === DOMAIN_TRANSFER_UNAVAILABILITY_REASONS.TRANSFER_PROHIBITED_REGISTRY_STATUS || unavailabilityReason === DOMAIN_TRANSFER_UNAVAILABILITY_REASONS.DOMAIN_TRANSFER_IN_PENDING_STATE
              "
            >
              -> {{ t('domainTransfer.unavailabilityModal.redemptionPeriod')
              }}<br />
              ->
              {{
                t(
                  'domainTransfer.unavailabilityModal.undergoingTransfer'
                )
              }}<br />
              ->
              {{ t('domainTransfer.unavailabilityModal.otherIssues') }}
            </template>
          </UITextSmRegular>
        </div>

        <template
          v-if="
            unavailabilityReason ===
            DOMAIN_TRANSFER_UNAVAILABILITY_REASONS.TRANSFER_PROHIBITED_DOMAIN_OUTSIDE_TRANSFER_WINDOW
          "
        >
          <UITextSmRegular class="text-gray-900">
            {{ t('domainTransfer.unavailabilityModal.canTransferAfter') }}
            <b>{{ transferAvailableDate }}</b
            >.
          </UITextSmRegular>
        </template>
      </div>
    </UIModalContent>
  </UIModal>
</template>
