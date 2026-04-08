<script setup lang="ts">
import { useVueI18n } from '@/plugin/vue-i18n'
import {
  DomainResponse,
  Funnel,
  FunnelServices,
  RedirectResponse,
} from '@/service/FunnelService'
import { REDIRECT_ACTION_TYPE } from '@/types'
import {
  AlertTriangleIcon,
  Edit02Icon,
  PlusIcon,
  Trash01Icon,
} from '@gohighlevel/ghl-icons/24/outline'
import {
  UIActionDropdown,
  UIEmpty,
  UIHeader,
  UITable,
  UITextSmMedium,
  UITooltip,
  renderIcon,
} from '@gohighlevel/ghl-ui'
import dayjs from 'dayjs'
import { debounce, truncate } from 'lodash'
import { TableColumns } from 'naive-ui/es/data-table/src/interface'
import { computed, h, onBeforeMount, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import RedirectAddEditModal from './RedirectAddEditModal.vue'
import RedirectDeleteModal from './RedirectDeleteModal.vue'

const route = useRoute()
const t = useVueI18n()
const locationId = (route?.params?.location_id as string) ?? ''
const totalCount = ref(0)
const limit = 10
const page = ref(1)
const selectedRowDetails = ref<RedirectResponse>()
const showDeleteModal = ref(false)
const availableDomains = ref<DomainResponse[]>([])
const allDomains = ref<DomainResponse[]>([])
const availableFunnels = ref<{ value: string; label: string }[]>([])
const availableWebsite = ref<{ value: string; label: string }[]>([])
const funnelsListForMapping = ref<Funnel[]>([])
const websiteListForMapping = ref<Funnel[]>([])
const redirectData = ref<RedirectResponse[]>([])
const regexRedirects = ref([] as string[])
const allStepsMapped = ref<
  Record<
    string,
    {
      funnelId: string
      funnelName: string
      stepId: string
      stepName: string
    }
  >
>({})
const showAddEditForm = ref(false)
const isFetching = ref(false)
const searchText = ref('')
const tableColumns: TableColumns<RedirectResponse> = [
  {
    key: 'domain',
    title: t('domain'),
    width: '40%',
    render(row) {
      if (isInvalid(row)) {
        return h(
          'div',
          {
            class: 'flex items-center',
            role: 'cell',
            'aria-label': `${t('domain')}: ${row.domain}`,
          },
          [
            h(UITextSmMedium, { role: 'text' }, { default: () => row.domain }),
            h(
              UITooltip,
              {
                placement: 'right-start',
                role: 'tooltip',
                'aria-label': t('warnings.invalidRedirect'),
              },
              {
                trigger: () =>
                  h(
                    AlertTriangleIcon,
                    {
                      class: 'h-4 w-4 text-red-600 ml-2',
                      role: 'svg',
                      'aria-hidden': 'false',
                    },
                    []
                  ),
                default: () =>
                  h('span', { role: 'tooltip' }, t('warnings.invalidRedirect')),
              }
            ),
          ]
        )
      } else {
        return h('div', { role: 'cell' }, [
          h(UITextSmMedium, { role: 'text' }, { default: () => row.domain }),
        ])
      }
    },
  },
  {
    key: 'path',
    title: t('path'),
    render(row) {
      if (row.path === '*')
        return h(UITextSmMedium, {}, { default: () => '/*' })
      else return h(UITextSmMedium, {}, { default: () => row.path })
    },
  },
  {
    key: 'destination',
    title: t('destination'),
    render(row) {
      if (
        row.action === REDIRECT_ACTION_TYPE.URL ||
        row.action === REDIRECT_ACTION_TYPE.ALL
      ) {
        return h(UITextSmMedium, {}, { default: () => truncate(row.target) })
      } else if (
        row.action === REDIRECT_ACTION_TYPE.FUNNEL ||
        row.action === REDIRECT_ACTION_TYPE.WEBSITE
      ) {
        return h('div', {}, [
          h(
            UITextSmMedium,
            {},
            {
              default: () =>
                truncate(
                  `${
                    row.action === REDIRECT_ACTION_TYPE.FUNNEL
                      ? t('funnel')
                      : t('website')
                  }: ${allStepsMapped.value?.[row.target]?.funnelName}`
                ),
            }
          ),
          h(
            UITextSmMedium,
            {},
            {
              default: () =>
                truncate(
                  `${
                    row.action === REDIRECT_ACTION_TYPE.FUNNEL
                      ? t('step')
                      : t('page')
                  }: ${allStepsMapped.value?.[row.target]?.stepName}`
                ),
            }
          ),
        ])
      }
    },
  },
  {
    key: 'dateAdded',
    title: t('created'),
    render(row) {
      return h(
        UITextSmMedium,
        {},
        {
          default: () => dayjs(row.dateUpdated).format('MMM DD, YYYY hh:mm A'),
        }
      )
    },
  },
  {
    title: '',
    key: 'actions',
    render(row) {
      return h(
        UIActionDropdown,
        {
          options: [
            {
              label: t('edit'),
              key: 'edit',
              icon: renderIcon(Edit02Icon),
              'data-testid': `edit-redirect-${row._id}`,
            },
            {
              label: t('delete'),
              key: 'delete',
              icon: renderIcon(Trash01Icon),
              'data-testid': `delete-redirect-${row._id}`,
            },
          ],
          onSelect: (val: string) => {
            selectedRowDetails.value = row
            if (val === 'edit') {
              showAddEditForm.value = true
            } else if (val === 'delete') {
              showDeleteModal.value = true
            }
          },
          id: 'table1-drop',
          'data-testid': `action-dropdown-${row._id}`,
        },
        {}
      )
    },
  },
]

const fetchRedirects = async () => {
  const { data: redirectResponse } = await FunnelServices.getRedirects({
    locationId,
    limit,
    offset: (page.value - 1) * limit,
    search: searchText.value,
  })
  if (redirectResponse.data.length === 0 && page.value > 1) {
    await onPageChange(page.value - 1)
    return
  }
  redirectData.value = redirectResponse?.data ?? []
  totalCount.value = redirectResponse?.count ?? 0
}

const onPageChange = async (change: number) => {
  page.value = change
  await fetchRedirects()
}

const totalPages = computed(() => Math.ceil(totalCount.value / limit))

const onCreateForm = () => {
  showAddEditForm.value = true
  selectedRowDetails.value = undefined
}

const isInvalid = (redirect: RedirectResponse) => {
  /*
  Any existing URL redirect won't work if the same domain is added with a '*' redirect.
  This will show an alert near the old invalid URL redirects.
  */
  if (
    regexRedirects.value?.includes(redirect.domain) &&
    redirect.pathLowercase !== '*'
  )
    return true
  return false
}

onBeforeMount(async () => {
  try {
    isFetching.value = true
    if (locationId) {
      const [domainRes, funnelRes] = await Promise.allSettled([
        FunnelServices.getAllDomainsByLocation(locationId),
        FunnelServices.fetchFunnels({
          locationId,
        }),
        fetchRedirects(),
      ])
      if (
        domainRes.status === 'fulfilled' &&
        funnelRes.status === 'fulfilled'
      ) {
        allDomains.value = domainRes?.value?.data?.domains ?? []
        const connectedDomains =
          allDomains.value.map(domain => domain.url) || []
        try {
          if (connectedDomains?.length) {
            const { data: allRegexRedirects } =
              await FunnelServices.getBulkRegexRedirects({
                domains: connectedDomains,
                locationId: locationId,
              })
            regexRedirects.value =
              allRegexRedirects?.map(redirect => redirect.domain) || []
          }
        } catch (error) {
          console.error(error)
        }
        /*
        Filter out domains with '*' as path since they cannot have any redirects
        */
        availableDomains.value = allDomains.value
          .map(domain => {
            if (regexRedirects.value.includes(domain.url)) return undefined
            return domain
          })
          .filter(domain => domain)
        funnelRes.value?.data?.funnels?.map(funnel => {
          if (funnel.type == 'funnel' && funnel.domainId) {
            funnelsListForMapping.value.push(funnel)
            availableFunnels.value.push({
              value: funnel._id,
              label: funnel.name,
            })
          } else if (funnel.type == 'website' && funnel.domainId) {
            websiteListForMapping.value.push(funnel)
            availableWebsite.value.push({
              value: funnel._id,
              label: funnel.name,
            })
          }
          if (funnel.domainId) {
            const steps = funnel.steps || []
            steps.forEach(step => {
              allStepsMapped.value[step.id] = {
                funnelId: funnel._id,
                funnelName: funnel.name,
                stepId: step.id,
                stepName: step.name,
              }
            })
          }
        })
      }
    }
  } catch (err) {
    console.error(err)
  } finally {
    isFetching.value = false
  }
})

watch(searchText, debounce(fetchRedirects, 500))
</script>

<template>
  <UIHeader
    id="redirect-header"
    data-testid="redirect-header"
    :title="t('title')"
    :primaryText="t('createLabel')"
    :primaryActionIcon="PlusIcon"
    @primaryClick="onCreateForm"
    role="banner"
    :aria-label="t('aria.pageHeader')"
  >
  </UIHeader>

  <UITable
    id="redirectTable"
    data-testid="redirect-table"
    transparent
    :loading="isFetching"
    :data="redirectData"
    :columns="tableColumns"
    :enableTextSearch="true"
    v-model:search-text="searchText"
    :search-input-placeholder="t('searchPlaceholder')"
    :pageSize="limit"
    :page="page"
    :pageCount="totalPages"
    @update:page="onPageChange"
    role="grid"
    :aria-label="t('aria.redirectsTable')"
    aria-busy="isFetching"
  >
    <template #empty>
      <UIEmpty
        id="redirect-list-empty"
        data-testid="redirect-empty-state"
        :title="t('emptyStateTitle')"
        :positiveText="t('createLabel')"
        @positiveClick="onCreateForm"
        :positiveIcon="PlusIcon"
        role="region"
        :aria-label="t('emptyStateTitle')"
        aria-live="assertive"
      >
      </UIEmpty>
    </template>
  </UITable>
  <RedirectAddEditModal
    v-model:showModal="showAddEditForm"
    :availableDomains="availableDomains"
    :allDomains="allDomains"
    :redirectDetails="selectedRowDetails"
    :allFunnels="availableFunnels"
    :allWebsite="availableWebsite"
    :funnelsListForMapping="funnelsListForMapping"
    :websiteListForMapping="websiteListForMapping"
    :allStepsMapped="allStepsMapped"
    @success="fetchRedirects"
  />
  <RedirectDeleteModal
    v-model:showModal="showDeleteModal"
    :redirectDetails="selectedRowDetails"
    @success="fetchRedirects"
  />
</template>
