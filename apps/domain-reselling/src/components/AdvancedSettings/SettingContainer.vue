<script setup lang="ts">
import { DomainHub } from '@/types/domain-hub';
import { UITab, UITabs, UIText, UITextSmMedium } from '@gohighlevel/ghl-ui';
import { ref } from 'vue';
import DomainHubDomainRenewSettings from '../DomainHub/DomainHubDomainRenewSettings.vue';
import TransferOut from './TransferOut.vue';
import { useVueI18n } from '@/plugin/vue-i18n'

const tabs = [{id: 'domain-renewal', labelTranslationKey: 'domainRenew.domainRenewal' }, {id: 'configuration', labelTranslationKey: 'transferOut.domainTransferOutTitle'}]

defineProps<{
  domainDetails: DomainHub
  isLoading: boolean
  fetchDomainDetails: () => void
}>()
const t = useVueI18n()

const activeRouteTab = ref(tabs[0].id)

const onTabClick = (value: string) => {
  activeRouteTab.value = value
}
</script>

<template>
  <div class="flex flex-col gap-4">
    <UIText size="3xl" weight="semibold" class="text-gray-900" id="advanced-settings-title">
      {{ t('advancedSettings') }}
    </UIText>
    <div class="bg-white rounded-lg shadow p-6 flex flex-col gap-4">
      <UIText size="3xl" weight="semibold" class="text-gray-900" id="domain-registration-title">
        {{ t('domainRegistration') }}
      </UIText>
      <UITabs
        type="line"
        :value="activeRouteTab"
        @update:value="onTabClick"
        class="mt-3"
        id="tabs"
      >
        <UITab
          :name="tab.id"
          v-for="tab in tabs"
          :key="tab.id"
        >
          <UITextSmMedium>{{ t(tab.labelTranslationKey) }}</UITextSmMedium>
        </UITab>
      </UITabs>
      <DomainHubDomainRenewSettings 
        v-if="activeRouteTab === 'domain-renewal'"
        :domain-details="domainDetails"
        :isLoading="isLoading"
        @refreshDomainDetails="fetchDomainDetails"
      />
      <TransferOut 
        v-if="activeRouteTab === 'configuration'" 
        :domain-details="domainDetails" />
    </div>
  </div>
</template>

<style scoped></style>
