<script lang="ts" setup>
import { EntityAdapterFactory } from '@/factory/EntityAdapterFactory'
import { ANALYTICS_TYPE } from '@/helper/const'
import { useVueI18n } from '@/plugin/vue-i18n'
import { defaultTabOptions, tabOptionsMap, useFilters } from '@/store'
import { AnalyticsType } from '@/types'
import { SelectBaseOption, UISelect } from '@platform-ui/ghl-ui'
import { unwrapValue } from '@platform-ui/vue-compat-utils'
import { debounce } from 'lodash'
import { Ref, computed, inject, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'

const props = defineProps({
  standalone: {
    type: Boolean,
    default: false,
  },
  modelValue: {
    type: String,
    default: undefined,
  },
  customClass: {
    type: String,
    default: 'w-64',
  },
})

const emit = defineEmits<{
  (e: 'update:modelValue', value: string | undefined): void
}>()

const store = inject<any>('store')
const locale = inject<any>('locale')

const locationId = store.state.locations.currentLocation.id
const t = useVueI18n()

const list: Ref<(SelectBaseOption & { item: any })[]> = ref([
  {
    label: t('common.all'),
    value: 'all',
    item: null,
  },
])

watch(
  () => locale?.value,
  () => {
    const allItem = list.value.find(option => option.value === 'all')
    if (allItem) {
      allItem.label = t('common.all')
    }
  }
)

const filterStore = useFilters()

const limit = 20
const page = ref(1)
const total = ref(0)
const searchText = ref('')
const isLoading = ref(false)
const router = useRouter()
const emitter = inject<any>('emitter')

const entityId = computed({
  get: () => {
    if (props.standalone) {
      return props.modelValue as string
    }
    return filterStore.entityId as string
  },
  set: (value: string) => {
    if (value === 'all') value = undefined

    if (props.standalone) {
      emit('update:modelValue', value)
      return
    }

    filterStore.entityId = value
    if (filterStore.type === ANALYTICS_TYPE.WEBINAR) {
      // When entity is "all" or undefined, both flags should be true
      if (!value) {
        filterStore.setEntityFlags({ recurring: true, ondemand: true })
      } else if (value) {
        const selected = list.value.find(item => item.value === value)
        const recurring = selected?.item?.webinarProperties?.recurring === true
        const ondemand =
          selected?.item?.webinarProperties?.webinarType === 'demand'
        filterStore.setEntityFlags({
          recurring: recurring,
          ondemand: ondemand,
        })
        if (filterStore.tab === 'recurring_webinar' && recurring !== true) {
          filterStore.tab = 'page_view'
        }
      }
    }
    router.push({
      name: 'analytics-v2',
      query: { ...unwrapValue(router?.currentRoute)?.query, entityId: value },
    })
    emitter.emit('update-analytics-card-data')
    page.value = 1
    getItems(true)
  },
})

const type = computed({
  get: () => {
    return filterStore.type
  },
  set: (value: AnalyticsType) => {
    filterStore.type = value
    filterStore.options = tabOptionsMap[value] || defaultTabOptions
    emitter.emit('update-analytics-card-data')
  },
})

const onSearch = debounce(async (key?: string) => {
  page.value = 1
  searchText.value = key
  getItems(true)
}, 300)

const totalPages = computed(() => Math.ceil(total.value / limit))

const onScroll = (e: Event) => {
  const currentTarget = e.currentTarget as HTMLElement
  if (
    currentTarget.scrollTop + currentTarget.offsetHeight >=
      currentTarget.scrollHeight - 10 &&
    page.value < totalPages.value
  ) {
    loadMore()
  }
}

const loadMore = debounce(() => {
  page.value = page.value + 1
  getItems()
}, 500)

const getItems = async (isReset = false) => {
  try {
    isLoading.value = true
    const service = EntityAdapterFactory(type.value)
    const { count, items } = await service.getItems({
      locationId,
      name: searchText.value ?? undefined,
      offset: (page.value - 1) * limit,
      limit: limit,
      type: type.value,
    })
    total.value = count

    if (items.length === 0) return list.value
    const formattedItems = items.map(item => {
      return {
        label: item.name,
        value: item._id,
        item: item,
      }
    })

    if (isReset) {
      list.value = formattedItems
    } else {
      list.value.push(...formattedItems)
    }

    if (list.value[0]?.value !== 'all') {
      list.value.unshift({
        label: t('common.all'),
        value: 'all',
        item: null,
      })
    }
    return list.value
  } catch (error) {
    console.error('Failed to fetch items->', error)
    return []
  } finally {
    isLoading.value = false
  }
}

const onSelectClose = (show: boolean) => {
  if (!show && searchText.value) {
    onSearch('')
  }
}

const ensureEntityInList = async (id: string | undefined) => {
  if (!id || id === 'all') return
  const exists = list.value.some(item => item.value === id)
  if (exists) return

  try {
    const service = EntityAdapterFactory(type.value)
    const item = await service.getItemById({
      id,
      locationId,
    })
    list.value.push({
      label: item.name,
      value: item._id,
      item: item,
    })
    if (!props.standalone) {
      filterStore.setEntityFlags({
        recurring: item?.webinarProperties?.recurring === true,
        ondemand: item?.webinarProperties?.webinarType === 'demand',
      })
    }
  } catch (error) {
    console.error(error)
  }
}

watch(entityId, (newId) => {
  ensureEntityInList(newId)
})

onMounted(async () => {
  await getItems()
  await ensureEntityInList(entityId.value)
})
</script>
<template>
  <UISelect
    :id="
      standalone
        ? 'analytics-select-standalone'
        : 'analytics-select-funnel-website'
    "
    :filterable="true"
    :value="entityId?.trim()?.length ? entityId : 'all'"
    :options="list"
    :loading="isLoading"
    :reset-menu-on-options-change="false"
    :placeholder="t('filters.placeholder.selectEntity')"
    :class="customClass"
    :remote="true"
    @search="onSearch"
    @scroll="onScroll"
    @update:value="(val: string) => {
      entityId = val
    }"
    @update:show="onSelectClose"
    :showTooltip="true"
  />
</template>
