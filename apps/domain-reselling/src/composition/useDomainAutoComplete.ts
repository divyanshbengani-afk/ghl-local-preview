import { DomainResponseInterface, DomainService } from '@/service/DomainService'
import { Ref, computed, getCurrentInstance, inject, onMounted, ref } from 'vue'
import { useRoute } from 'vue-router'
export const useDomainAutoComplete = (domainVal: Ref<string>) => {
  const route = useRoute()
  const locationId = route?.params?.location_id ?? ''

  const currentInstance = getCurrentInstance()

  const purchaseDomainList = ref<DomainResponseInterface[]>([])
  const storedOldFilterOptions = ref<{ label: string; value: string }[]>([])

  const getShow = (value: string) => {
    if (!value) {
      storedOldFilterOptions.value = purchaseDomainList.value.map(domain => ({
        value: domain.domain,
        label: domain.domain,
      }))
    }
    if (value.length > 1 && value.endsWith('.')) {
      storedOldFilterOptions.value =
        purchaseDomainList.value?.map(domain => ({
          value: domainVal.value + domain.domain,
          label: domainVal.value + domain.domain,
        })) ?? []
      return storedOldFilterOptions.value.length > 0
    }
    return domainVal.value && filteredDomainList.value?.length > 0
  }

  const fetchPurchasedDomainList = async () => {
    try {
      const { data: response } = await DomainService.fetchDomains({
        locationId: locationId,
      })
      purchaseDomainList.value = response.data
      storedOldFilterOptions.value = purchaseDomainList.value.map(domain => ({
        value: domain.domain,
        label: domain.domain,
      }))
    } catch (error) {
      console.error('Error while fetching purchased domain list', error)
    }
  }

  const filteredDomainList = computed(() => {
    const showOptions =
      domainVal.value?.length > 1 && domainVal.value?.endsWith('.')
    if (showOptions) {
      return storedOldFilterOptions.value
    } else {
      return storedOldFilterOptions.value.filter(domain =>
        domain.label.startsWith(domainVal.value)
      )
    }
  })

  onMounted(() => {
    if (currentInstance.props?.domainDetails) {
      purchaseDomainList.value = [
        currentInstance.props?.domainDetails ?? [],
      ] as DomainResponseInterface[]
    } else {
      fetchPurchasedDomainList()
    }
  })

  return {
    getShow,
    filteredDomainList,
    purchaseDomainList,
  }
}
