<script setup lang="ts">
import { useUtils } from '@/composition/useUtils'
import { useVueI18n } from '@/plugin/vue-i18n'
import { DomainService } from '@/service/DomainService'
import { TransferService } from '@/service/DomainTransferService'
import { DomainHub } from '@/types/domain-hub'
import {
  ArrowNarrowLeftIcon,
  ArrowRightIcon,
  InfoCircleIcon,
} from '@gohighlevel/ghl-icons/24/outline'
import {
  UIButton,
  UIPagination,
  UITextLgMedium,
  UITextSmMedium,
  UITooltip,
} from '@gohighlevel/ghl-ui'
import { debounce } from 'lodash'
import { computed, inject, onMounted, onUnmounted, ref, watch } from 'vue'
import DomainHubCard from './DomainHubCard.vue'
import DomainHubCardLoader from './DomainHubCardLoader.vue'
import { useRoute } from 'vue-router'
const emit = defineEmits<{
  (e: 'onShowDomainDetails', payload: DomainHub): void
  (e: 'onShowDetailedView', type: 'native' | 'external'): void
  (e: 'onShowOverview'): void
  (e: 'onShowEmptyState', type: 'native' | 'external'): void
  (
    e: 'onShowNoSearchDomainFound',
    payload: {
      type: 'native' | 'external'
      value: boolean
    }
  ): void
  (event: 'onShowTransferInDomain', payload: DomainHub): void
}>()

const props = defineProps<{
  type: 'native' | 'external'
  showDetailViewed: boolean
  transferDomainEnabled: boolean
  search: string
  forceShowViewForNative: boolean // when set to true, the view will not be hidden for native domains even if there are no domains
}>()

const { activateRefreshTimer, setupDomainHubDetails } = useUtils()
const isLoading = ref(false)
const data = ref<DomainHub[]>([])
const route = useRoute()
const store = inject<any>('store')
const t = useVueI18n()
const companyId = store?.state?.company?.company?.id
const locationId = route?.params?.location_id as string
const refreshTimer = ref(null)
const limit = ref(5)
const page = ref(1)
const total = ref(0)
const hideView = ref(false)

const onPageChange = (val: number) => {
  page.value = val
  fetchDomains(props.type === 'native')
}

const resetPagination = () => {
  emit('onShowNoSearchDomainFound', {
    type: props.type,
    value: false,
  })
  page.value = 1
  total.value = 0
}

const setupDomainHubDetailsForRedirection = async () => {
  await Promise.all(
    data.value.map(async (domain, index) => {
      const updatedDomain = await setupDomainHubDetails(domain, locationId)
      data.value[index] = {
        ...data.value[index],
        ...updatedDomain,
      }
    })
  )
}

const fetchPendingTransferStatus = async () => {
  try {
    const { data: response } =
      await TransferService.getAllPendingTransferDomains({
        locationId,
        domains: data.value.map(({ domain }) => domain).join(','),
      })

    data.value.forEach(domain => {
      const pendingTransfer = response.data.find(
        transfer => transfer.domain === domain.domain && transfer.locationOwner
      )
      domain.pendingTransfer = pendingTransfer ? true : false
      domain.transferId = pendingTransfer?.transferId
    })
  } catch (error) {
    console.error(error)
  }
}

const fetchDomains = async (isNative: boolean) => {
  try {
    hideView.value = false
    isLoading.value = true
    const { data: response } = await DomainService.fetchDomainHubList({
      locationId,
      companyId,
      isNative,
      limit: limit.value,
      offset: (page.value - 1) * limit.value,
      search: props.search,
    })
    data.value = response?.data ?? []
    total.value = response?.count ?? 0
    emit('onShowNoSearchDomainFound', {
      type: props.type,
      value: total.value === 0,
    })
    setRefreshTimerForNativeDomain()
    setupDomainHubDetailsForRedirection()
    if (!isNative && data.value.length > 0) {
      fetchPendingTransferStatus()
    }
  } catch (error) {
    console.error(error)
  } finally {
    isLoading.value = false
    if (data.value.length === 0) {
      hideView.value = !(
        props.forceShowViewForNative && props.type === 'native'
      )
    }
  }
}

const onSearchActivate = debounce(() => {
  if (props.search.length > 2 || props.search.length === 0) {
    resetPagination()
    fetchDomains(props.type === 'native')
  }
}, 700)

const setRefreshTimerForNativeDomain = () => {
  if (props.type !== 'native') return
  for (const domain of data.value) {
    if (
      domain?.resellingDetails?.createdAt &&
      !domain.resellingDetails.isVerified
    ) {
      const { difference, refresh } = activateRefreshTimer(
        domain.resellingDetails.createdAt
      )
      if (refresh) {
        refreshTimer.value = setTimeout(() => fetchDomains(true), difference)
        break
      }
    }
  }
}

const pageCount = computed(() => Math.ceil(total.value / limit.value))

watch(() => props.search, onSearchActivate)

watch(
  () => props.showDetailViewed,
  () => {
    if (props.showDetailViewed) {
      limit.value = 10
    } else {
      limit.value = 5
    }
    resetPagination()
    fetchDomains(props.type === 'native')
  }
)

// Ensure native view un-hides when parent forces it after initial fetch
watch(
  () => props.forceShowViewForNative,
  newVal => {
    if (props.type !== 'native') return
    hideView.value = !newVal
  }
)

onMounted(async () => {
  await fetchDomains(props.type === 'native')
  if (data.value.length === 0) {
    emit('onShowEmptyState', props.type)
  }
})

onUnmounted(() => {
  if (refreshTimer.value) clearTimeout(refreshTimer.value)
})
</script>

<template>
  <div class="w-full" v-if="!hideView" data-testid="domain-hub-list-detail">
    <div
      class="flex items-center justify-between mb-4"
      data-testid="list-detail-header"
    >
      <div
        class="flex items-center gap-2"
        data-testid="list-detail-title"
        v-if="!isLoading"
      >
        <UIButton
          v-if="props.showDetailViewed"
          id="switch-to-overview"
          type="default"
          size="medium"
          :disabled="false"
          :loading="false"
          :ghost="false"
          :quaternary="true"
          :circle="true"
          :text="false"
          @click="$emit('onShowOverview')"
        >
          <ArrowNarrowLeftIcon class="w-4 h-4" />
        </UIButton>
        <UITextLgMedium
          class="text-gray-900 font-semibold flex items-center gap-1"
        >
          {{
            type === 'native'
              ? t('internal', { domain: t('domains') })
              : t('external', { domain: t('domains') })
          }}
          ({{ total }})
          <UITooltip>
            <template #trigger>
              <InfoCircleIcon class="w-4 h-4 text-gray-400" />
            </template>
            {{
              type === 'native'
                ? t('internalDescription')
                : t('externalDescription')
            }}
          </UITooltip>
        </UITextLgMedium>
        <UIButton
          id="view-all"
          v-if="total > limit"
          class="ml-3"
          @click="$emit('onShowDetailedView', props.type)"
          size="medium"
          :disabled="false"
          :loading="false"
          :ghost="false"
          :quaternary="true"
          :circle="true"
          :text="true"
        >
          <UITextSmMedium>{{ t('viewAll') }}</UITextSmMedium>
          <ArrowRightIcon class="inline-block w-4 h-4" />
        </UIButton>
      </div>
    </div>
    <slot name="actionRequired" v-if="!isLoading" />
    <div
      class="flex flex-col gap-5 mt-5"
      data-testid="domain-list-content"
      v-if="isLoading"
    >
      <DomainHubCardLoader />
    </div>
    <div class="flex flex-col gap-5" data-testid="domain-list-content" v-else>
      <DomainHubCard
        v-for="domainData in data"
        :key="domainData._id"
        :payload="domainData"
        :transfer-domain-enabled="transferDomainEnabled"
        @show-details="$emit('onShowDomainDetails', domainData)"
        @on-show-transfer-in-domain="
          $emit('onShowTransferInDomain', domainData)
        "
        @refresh="fetchDomains(props.type === 'native')"
      />
    </div>
    <div
      class="flex justify-end pt-4"
      id="hub-footer"
      v-if="showDetailViewed"
      data-testid="domain-list-pagination"
    >
      <UIPagination
        id="domain-hub-pagination"
        :page="page"
        :page-count="pageCount"
        :page-size="total"
        @update:page="onPageChange"
        :is-loading="isLoading"
      />
    </div>
  </div>
</template>

<style scoped></style>
