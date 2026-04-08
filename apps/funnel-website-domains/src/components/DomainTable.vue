<script lang="ts" setup>
import { useEvents } from '@/composition/useEvents'
import { useVueI18n } from '@/plugin/vue-i18n'

import { useDNSRecordMigration } from '@/composition/useDNSRecordMigration'
import {
  Code01Icon,
  InfoCircleIcon,
  Pencil02Icon,
  Trash01Icon,
} from '@gohighlevel/ghl-icons/24/outline'
import {
  UIActionDropdown,
  UIEmpty,
  UITable,
  UITextSmMedium,
  UITooltip,
  renderIcon,
} from '@gohighlevel/ghl-ui'
import dayjs from 'dayjs'
import {
  computed,
  h,
  inject,
  onBeforeUnmount,
  onMounted,
  ref,
  watch,
} from 'vue'
import { getFunnelList } from '../helper'
import AddEditDomainModal from '../modals/AddEditDomainModal.vue'
import AddEditXmlSiteMapModal from '../modals/AddEditXmlSiteMapModal.vue'
import {
  CreateDomainParams,
  Domain,
  DomainServices,
} from '../service/DomainService'
import { FunnelStepsAvailable } from '../types'

import RedirectExistsModal from '@/modals/RedirectExistsModal.vue'
import { FunnelLookupServices } from '@/service/FunnelLookupService'
import { debounce } from 'lodash'
import { FunnelServices } from '../service/FunnelService'
import { useRoute } from 'vue-router'

const { updateDomain, clearCache, createNewDomain } = useEvents()
const { migrationStatusHeading, migrationCTAHeading } = useDNSRecordMigration()
const emitter = inject<any>('emitter')
const route = useRoute()

const loading = ref(false)
const isLoadingFunnelSteps = ref(false)
const domains = ref<Domain[]>([])
const selectedDomain = ref<Domain>()
const locationId = route?.params?.location_id ?? ''
const perPage = ref(10)
const page = ref(1)
const totalPages = ref(0)
const searchTerm = ref('')
const showAddEditDomainModal = ref(false)
const showAddEditXmlModal = ref(false)
const showRedirectExistsModal = ref(false)
const funnelStepsAvailable = ref<FunnelStepsAvailable[]>([])
const regexRedirects = ref<Record<string, Record<string, string>>>({})
const { delay } = useEvents()
const t = useVueI18n()

const columnsHeading = [
  {
    title: `${t('common.name')}`,
    key: 'url',
    render(row) {
      if (regexRedirects.value?.[row.url])
        /*
        If '*' redirect exists then show alert icon with tooltip
        */
        return h(
          'div',
          {
            class: 'flex items-center',
            role: 'cell',
            'data-testid': `domain-name-${row._id}`,
          },
          [
            h(
              UITextSmMedium,
              { role: 'text' },
              {
                default: () => row.url,
              }
            ),
            h(
              UITooltip,
              {
                placement: 'right-start',
                role: 'tooltip',
                'aria-label': t('warning.regexRedirectExists', {
                  domain: regexRedirects.value?.[row.url]?.target,
                }),
              },
              {
                trigger: () =>
                  h(
                    InfoCircleIcon,
                    {
                      class: 'h-4 w-4 ml-2',
                      role: 'img',
                      'aria-hidden': 'false',
                    },
                    []
                  ),
                default: () =>
                  t('warning.regexRedirectExists', {
                    domain: regexRedirects.value?.[row.url]?.target,
                  }),
              }
            ),
          ]
        )
      else
        return h(
          UITextSmMedium,
          {},
          {
            default: () => row.url || '-',
          }
        )
    },
  },
  {
    title: `${t('common.lastUpdated')}`,
    key: 'updatedAt',
    render(row) {
      return h(
        UITextSmMedium,
        {},
        {
          default: () => dayjs(row.updatedAt).format('MMM DD, YYYY hh:mm A'),
        }
      )
    },
  },
  {
    title: '',
    key: 'migrationStatus',
    render(row: Domain) {
      return migrationStatusHeading(row)
    },
  },
  {
    title: '',
    key: 'migrateCTA',
    render(row: Domain) {
      return migrationCTAHeading(row)
    },
  },
  {
    title: '',
    key: 'actions',
    render(row) {
      return h(
        UIActionDropdown,
        {
          options: generateRowActions(row),
          onSelect: action => dropDownActionChange(action, row),
          id: 'table1-drop',
        },
        {}
      )
    },
  },
]

const refreshTable = async () => {
  try {
    loading.value = true
    await delay(2000) // for mongo sync
    await getDomainsData()
  } catch (err) {
    console.error(err)
  } finally {
    loading.value = false
  }
}

onMounted(async () => {
  emitter.on('update:domainsList', response => {
    if (response.success) updateDomainList(response)
  })
  emitter.on('create:domain', response => {
    if (response.success) {
      showAddEditDomainModal.value = false
      domains.value = [response.domain, ...domains.value]
    }
  })
  emitter.on('fetch:domain', getDomainsData)
  emitter.on('initiate:domain', response => {
    if (response.success) updateDomainList(response)
  })
  emitter.on('onMigrateSuccessfully', refreshTable)
  await getDomainsData()
  if (process.env.mode === 'production') {
    await sendPendoEvents()
  }
  await fetchFunnels()
})

onBeforeUnmount(() => {
  emitter.off('update:domainsList')
  emitter.off('create:domain')
  emitter.off('fetch:domain')
  emitter.off('initiate:domain')
  emitter.off('onMigrateSuccessfully')
})

const emptyStateTitle = computed(() => {
  return `${t('common.noDomainsFound', { searchTerm: searchTerm.value })}`
})

const emptyStateDescription = computed(() => {
  if (searchTerm.value.length)
    return `${t('common.emptySearchText', { searchTerm: searchTerm.value })}`
  return ''
})

const updateDomainList = response => {
  domains.value = domains.value.map(domain => {
    if (domain.url === response.url) {
      domain.errorPage = response.errorPage
      domain.defaultPage = response.defaultPage
    }
    return domain
  })
}

const successCallback = async (domainDetails: CreateDomainParams) => {
  await updateDomain(domainDetails)
  await clearCache({ event: 'edit', domain: domainDetails.url })
  showAddEditDomainModal.value = false
}

const getDomainsData = async () => {
  try {
    loading.value = true
    const params = {
      locationId,
      limit: perPage.value,
      offset: perPage.value * (page.value - 1),
      searchTerm: searchTerm.value,
    }
    const { data } = await DomainServices.listDomains(params)
    const domainsList = data.domains?.map(domain => domain.url) || []

    try {
      if (domainsList?.length) {
        const { data: redirects } =
          await FunnelLookupServices.getBulkRegexRedirects({
            domains: domainsList,
            locationId,
          })
        regexRedirects.value =
          redirects?.reduce((acc, redirect) => {
            acc[redirect.domain] = redirect
            return acc
          }, {}) ?? {}
      }
    } catch (error) {
      console.error(error)
    }

    domains.value = data.domains
    totalPages.value = Math.ceil(data.count / perPage.value)
    if (totalPages.value < page.value) {
      page.value = 1
    }
    loading.value = false
  } catch (error) {
    loading.value = false
    console.error(error)
  }
}

const generateRowActions = row => {
  let rowActions = [
    {
      label: `${t('modals.xmlSiteMap')}`,
      key: 'xml-site-maps',
      showOption: row.defaultDomain && !regexRedirects.value?.[row.url], // Render xml site maps option only if the domain is defaultDomain and no * redirect is added for the domain
      icon: renderIcon(Code01Icon),
    },
    {
      label: `${t('common.edit')}`,
      key: 'edit',
      showOption: row.defaultDomain && !regexRedirects.value?.[row.url], // Render Edit option only if the domain is defaultDomain and no * redirect is added for the domain
      icon: renderIcon(Pencil02Icon),
    },
    {
      label: `${t('common.delete')}`,
      key: 'delete',
      showOption: true,
      icon: renderIcon(Trash01Icon),
    },
  ]
  rowActions = rowActions.filter(rowAction => rowAction.showOption)

  return rowActions
}

const dropDownActionChange = (action, row) => {
  selectedDomain.value = row
  switch (action) {
    case 'xml-site-maps':
      showAddEditXmlModal.value = true
      break
    case 'edit':
      showAddEditDomainModal.value = true
      break
    case 'delete':
      deleteDomain(row)
      break
    default:
      break
  }
}

const deleteDomain = async (domain: Domain) => {
  // Check if url redirects exists for this domain
  const { data } = await FunnelLookupServices.checkIfRedirectExistForDomain({
    locationId,
    domain: domain.url,
  })
  const redirectExists = data.exists
  if (redirectExists) {
    showRedirectExistsModal.value = true
    return
  }

  const deleteConfirmed = confirm(
    `${t('modals.doYouWantToDelete', { item: domain.url })}`
  )
  if (deleteConfirmed) {
    try {
      loading.value = true
      await clearCache({ event: 'delete', domain: domain.url })
      // Find index of the domain to be deleted
      const domainPos = domains.value.findIndex(d => d._id === domain._id)
      if (domainPos > -1) {
        // Remove the item from the array
        await DomainServices.deleteDomain({
          locationId,
          domainId: domain._id,
        })
        domains.value = domains.value.filter(d => d._id !== domain._id)
        loading.value = false
      }
    } catch (error) {
      console.error(error)
      alert(`${t('errors.somethingWentWrong')}`)
    }
  }
}

const sendPendoEvents = async () => {
  try {
    await DomainServices.sendPendoEvent(locationId, {
      pendoAccountData: {
        funnel: {
          domainCount: domains.value.length * totalPages.value,
        },
      },
    })
  } catch (error) {
    console.info('Error sending pendo event', error)
  }
}

const fetchFunnels = async () => {
  isLoadingFunnelSteps.value = true
  const { data } = await FunnelServices.fetchFunnels({
    locationId,
  })
  funnelStepsAvailable.value = getFunnelList(data.funnels)
  isLoadingFunnelSteps.value = false
}

const pageChange = change => {
  page.value = change
  getDomainsData()
}

const clearSearch = () => {
  searchTerm.value = ''
  getDomainsData()
}

watch(searchTerm, debounce(getDomainsData, 500))
</script>
<template>
  <div>
    <UITable
      id="domains-list"
      data-testid="domains-table"
      transparent
      :columns="columnsHeading"
      :data="domains"
      :pageCount="totalPages"
      :searchInputPlaceholder="`${t('placeHolders.searchForDomain')}`"
      v-model:searchText="searchTerm"
      :loading="loading"
      @update:page="pageChange"
      role="grid"
      :aria-label="t('aria.domainsList')"
    >
      <template #empty>
        <UIEmpty
          id="domains-list-empty"
          data-testid="domains-empty-state"
          :title="emptyStateTitle"
          :description="emptyStateDescription"
          :negativeText="searchTerm.length ? t('common.clearSearch') : ''"
          @negativeClick="clearSearch"
          role="status"
          aria-live="polite"
        >
        </UIEmpty>
      </template>
    </UITable>
    <AddEditDomainModal
      :show="showAddEditDomainModal"
      :domain="selectedDomain"
      :funnelStepsAvailable="funnelStepsAvailable"
      :isLoadingFunnelSteps="isLoadingFunnelSteps"
      @update:success="
        payload => {
          if (selectedDomain) successCallback(payload)
          else createNewDomain(payload)
        }
      "
      @closeModal="showAddEditDomainModal = false"
    />
    <AddEditXmlSiteMapModal
      :show="showAddEditXmlModal"
      :domain="selectedDomain"
      @update:success="showAddEditXmlModal = false"
      @update:show="showAddEditXmlModal = false"
    />
    <RedirectExistsModal
      :show="showRedirectExistsModal"
      @update:show="showRedirectExistsModal = false"
    />
  </div>
</template>
<style>
.hl-empty .hl-empty-actions > button:last-child {
  margin-right: 0 !important;
}
</style>
