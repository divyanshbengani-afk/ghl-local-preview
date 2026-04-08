import { FunnelServices } from '@/service/FunnelService'
import { ref } from 'vue'
import { unwrapValue } from '@platform-ui/vue-compat-utils'
import { useRouter } from 'vue-router'
export const useFunnelSplitTestHelper = () => {
  const router = useRouter()
  const locationId = ref<string>(
    unwrapValue(router?.currentRoute)?.params?.location_id
  )

  const getAdditionalRoutes = async (funnelId, funnelStep, funnelDomain) => {
    try {
      const {
        data: { data: lookups },
      } = await FunnelServices.getAllLookups({
        funnelId: funnelId,
        locationId: locationId.value,
        typeId: funnelStep.id,
      })

      return lookups
        .map(lookup => {
          if (
            !(lookup.domain === funnelDomain && lookup.path === funnelStep.url)
          )
            return {
              id: lookup._id,
              domain: lookup.domain,
              path: lookup.path,
              fullPath: lookup.domain + lookup.path,
            }
        })
        .filter(lookup => lookup != undefined)
    } catch (err) {
      console.error(err)
      return []
    }
  }

  return {
    getAdditionalRoutes,
  }
}
