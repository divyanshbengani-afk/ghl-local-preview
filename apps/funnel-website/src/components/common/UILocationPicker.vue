<script name="UILocationPicker" setup lang="ts">
import { UISelect } from '@gohighlevel/ghl-ui'
import { SelectBaseOption } from '@gohighlevel/ghl-ui/dist/types/components/select/Select.vue'
import { debounce } from 'lodash'
import { computed, inject, onBeforeMount, ref } from 'vue'
import { LocationServices } from '../../service/LocationService'

const props = defineProps<{
  modelValue: string[]
  addCurrentLocation?: boolean
  multiSelect?: boolean
}>()

const emit = defineEmits<{
  (e: 'update:modelValue', payload: string[]): void
}>()

const multiselect = ref()
const store = inject<any>('store')
const resetListFlag = ref(false)
const isLoading = ref(false)
const page = ref(1)
const limit = 20
const totalCount = ref(0)
const selectedOptionList = ref<SelectBaseOption[]>()
const locationData = ref<SelectBaseOption[]>([])
const companyId = store?.state?.company?.company?.id ?? ''

const loadLocationData = async (searchText?: string) => {
  try {
    isLoading.value = true
    const { data } = await LocationServices.search({
      companyId,
      deleted: false,
      limit,
      skip: (page.value - 1) * limit,
      query: searchText,
    })
    totalCount.value = data.hit?.[0]?.count ?? 0

    const options = data.locations.reduce<SelectBaseOption[]>((acc, loc) => {
      if (!props.modelValue.includes(loc._id)) {
        acc.push({
          label: loc.name || 'NO NAME',
          value: loc._id,
        })
      }
      return acc
    }, [])

    if (searchText) {
      locationData.value = options
    } else {
      if (resetListFlag.value) {
        locationData.value = [
          ...(Array.isArray(selectedOptionList.value)
            ? selectedOptionList.value
            : []),
          ...options,
        ]
        resetListFlag.value = false
      } else {
        locationData.value.push(...options)
      }
    }
  } catch (err) {
    console.error('Error Fetching Location')
    console.error(err)
  } finally {
    isLoading.value = false
  }
}

const loadMore = debounce(() => {
  page.value = page.value + 1
  loadLocationData()
}, 500)

const onUpdateModelValue = async (
  value: string[],
  options: SelectBaseOption[]
) => {
  emit('update:modelValue', value)
  selectedOptionList.value = options
  resetListFlag.value = true
  handleSearch()
}

const handleSearch = debounce((val?: string) => {
  page.value = 1
  loadLocationData(val)
}, 500)

const handleScroll = (e: Event) => {
  const currentTarget = e.currentTarget as HTMLElement
  if (
    currentTarget.scrollTop + currentTarget.offsetHeight >=
      currentTarget.scrollHeight - 10 &&
    page.value < totalPages.value
  ) {
    loadMore()
  }
}

const totalPages = computed(() => Math.ceil(totalCount.value / limit))

onBeforeMount(async () => {
  if (props.addCurrentLocation) {
    const currentLocation = store.state?.locations?.currentLocation
    if (currentLocation) {
      locationData.value = [
        { label: currentLocation.name, value: currentLocation.id },
      ]
      onUpdateModelValue([currentLocation.id], locationData.value)
      return
    }
  }
  await loadLocationData()
})
</script>

<template>
  <UISelect
    ref="multiselect"
    :value="modelValue"
    :virtual-scroll="true"
    @update:value="onUpdateModelValue"
    id="location-multiselect"
    :multiple="multiSelect"
    :remote="true"
    :filterable="true"
    :reset-menu-on-options-change="false"
    :loading="isLoading"
    @search="handleSearch"
    @scroll="handleScroll"
    :options="locationData"
  />
</template>
