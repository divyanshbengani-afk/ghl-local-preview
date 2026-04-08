<script setup lang="ts">
import { useVueI18n } from '@/plugin/vue-i18n'
import { DomainService } from '@/service/DomainService'
import { DOMAIN_CONNECT_PRODUCT_TYPES } from '@/types/domain'
import {
  ConnectedProduct,
  DOMAIN_HUB_CONNECTED_PRODUCT_TYPE,
} from '@/types/domain-hub'
import { ArrowNarrowLeftIcon } from '@gohighlevel/ghl-icons/24/outline'
import {
  UIAlert,
  UIButton,
  UIDisplaySmMedium,
  UITable,
  UITextMdMedium,
  UITextSmMedium,
} from '@gohighlevel/ghl-ui'
import { debounce } from 'lodash'
import { h, inject, onMounted, onUnmounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
defineEmits<{
  (event: 'onShowHome'): void
}>()

const route = useRoute()
const emitter = inject<any>('emitter')
const t = useVueI18n()
const locationId = route?.params?.location_id as string
const migrationRequiredDomains = ref<ConnectedProduct[]>([])
const limit = 10
const page = ref(1)
const isLoading = ref(false)
const totalCount = ref(0)
const totalPages = ref(0)
const search = ref('')

const fetchMigrationRequiredDomain = async () => {
  try {
    isLoading.value = true
    const { data: response } = await DomainService.fetchMigrationRequiredDomain(
      {
        locationId,
        limit,
        offset: (page.value - 1) * limit,
        search: search.value,
      }
    )
    migrationRequiredDomains.value = response.data
    totalCount.value = response.count
    totalPages.value = Math.ceil(response.count / limit)
  } catch (error) {
    console.error(error)
  } finally {
    isLoading.value = false
  }
}

const resetPagination = () => {
  page.value = 1
  totalCount.value = 0
  totalPages.value = 0
}

const migrateDomain = (domain: ConnectedProduct) => {
  emitter.emit('domain-connect-show', {
    team:
      domain.product === DOMAIN_HUB_CONNECTED_PRODUCT_TYPE.SITES
        ? DOMAIN_CONNECT_PRODUCT_TYPES.FUNNELWEBSITE
        : DOMAIN_CONNECT_PRODUCT_TYPES.CLIENT_PORTAL,
    prefillDomain: domain.domain,
    migrateDomain: true,
  })
}

const columns = ref([
  {
    title: t('domain'),
    key: 'domain',
    render: (row: ConnectedProduct) => {
      return row.domain
    },
  },
  {
    title: t('actionRequired'),
    key: 'actionRequired',
    render: (row: ConnectedProduct) => {
      return h(
        UIButton,
        {
          id: 'migrate-domain',
          size: 'small',
          disabled: false,
          loading: false,
          ghost: false,
          quaternary: true,
          circle: true,
          text: true,
          onClick: () => {
            migrateDomain(row)
          },
        },
        {
          default: () => h(UITextSmMedium, t('fixNow')),
        }
      )
    },
  },
])

watch(page, () => {
  fetchMigrationRequiredDomain()
})

watch(
  search,
  debounce(val => {
    if (val.length > 2 || val.length === 0) {
      resetPagination()
      fetchMigrationRequiredDomain()
    }
  }, 700)
)

onMounted(() => {
  fetchMigrationRequiredDomain()
  emitter.on('onMigrateSuccessfully', () => {
    search.value = ''
    resetPagination()
    fetchMigrationRequiredDomain()
  })
})

onUnmounted(() => {
  emitter.off('onMigrateSuccessfully')
})
</script>
<template>
  <div
    class="flex flex-col gap-4"
    data-testid="domain-hub-migration"
    role="main"
    aria-labelledby="migration-title"
  >
    <div
      class="flex items-center justify-between"
      data-testid="migration-header"
    >
      <div class="flex items-center gap-2">
        <UIButton
          id="switch-to-overview"
          type="default"
          size="medium"
          :disabled="false"
          :loading="false"
          :ghost="false"
          :quaternary="true"
          :circle="true"
          :text="false"
          @click="$emit('onShowHome')"
          :aria-label="t('domainHub.migration.backToOverviewAriaLabel')"
        >
          <ArrowNarrowLeftIcon class="w-5 h-5" aria-hidden="true" />
        </UIButton>
        <UIDisplaySmMedium
          id="migration-title"
          class="text-gray-900 font-semibold flex items-center gap-1"
        >
          {{ t('actionRequired', { domain: t('domains') }) }}
        </UIDisplaySmMedium>
      </div>
    </div>
    <UIAlert
      id="migration-required-notice"
      type="info"
      data-testid="migration-alert"
      role="alert"
    >
      <template #title>
        <UITextLgMedium>{{ t('migrationRequiredAlertTitle') }}</UITextLgMedium>
      </template>
      <template #content>
        <UITextSmMedium>{{
          t('migrationRequiredAlertDescription')
        }}</UITextSmMedium>
      </template>
    </UIAlert>
    <UITable
      id="migration-required-domains"
      data-testid="migration-domains-table"
      :columns="columns"
      :data="migrationRequiredDomains"
      :loading="isLoading"
      v-model:search-text="search"
      :pageCount="totalPages"
      v-model:page="page"
      :search-input-placeholder="t('recordSearchPlaceholder')"
      role="grid"
      :aria-label="t('domainHub.migration.tableAriaLabel')"
    >
      <template #filter-left-start>
        <UITextMdMedium class="text-gray-900 font-semibold"
          >{{ t('allDomains') }}
          <span> ({{ totalCount }}) </span></UITextMdMedium
        >
      </template>
    </UITable>
  </div>
</template>
