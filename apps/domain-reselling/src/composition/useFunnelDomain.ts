import {
  CreateDomainParams,
  FunnelDomainServices,
} from '@/service/FunnelDomainService'
import {
  FunnelLookup,
  FunnelLookupServices,
  GetLookupByDomainAndPath,
} from '@/service/FunnelLookupService'
import {
  Funnel,
  FunnelLookupTypeENUM,
  FunnelServices,
} from '@/service/FunnelService'

import { useVueI18n } from '@/plugin/vue-i18n'
import { FunnelPageServices } from '@/service/FunnelPageService'
import { useRoute } from 'vue-router'

export const useFunnelDomain = () => {
  const t = useVueI18n()
  const route = useRoute()
  const locationId = route?.params?.location_id ?? '' as string
  const checkForUniqueFunnelUrl = async (params: GetLookupByDomainAndPath) => {
    try {
      const {
        data: { unique },
      } = await FunnelLookupServices.checkUniqueUrl(params)
      return !!unique
    } catch (error) {
      console.error(error)
    }
  }

  const isDomainLookup = (lookup: FunnelLookup) => {
    if (lookup.type === FunnelLookupTypeENUM.DOMAIN) return true

    // Currently Root url lookup is added as Step type
    if (
      lookup.domain &&
      lookup.path === '/' &&
      lookup.type === FunnelLookupTypeENUM.STEP
    )
      return true

    return false
  }

  const getRandomNumber = () => {
    return Math.floor(1000 + Math.random() * 9000)
  }

  const getUniqueFunnelUrl = async (params: {
    domain: string
    path: string
    locationId: string
  }): Promise<string> => {
    const { domain, path, locationId } = params
    const funnelUrlIsUnique = await checkForUniqueFunnelUrl(params)
    if (funnelUrlIsUnique) {
      return path
    }
    const newFunnelUrl = `${path}-${getRandomNumber()}`
    return getUniqueFunnelUrl({ domain, path: newFunnelUrl, locationId })
  }

  const getValidFunnelLookupUrl = (url = '') => {
    if (!url || !url.length) {
      throw new Error(`Invalid URL for funnel lookup --> ${url}`)
    }

    if (url.startsWith('/')) return url

    return `/${url}`
  }

  const updateDomainForAllFunnelLookups = async (
    funnel: Funnel,
    funnelUrl: string,
    domain: string,
    createNewLookups: boolean
  ) => {
    try {
      // need to update all lookups where this was the funnel id as domain got updated
      let lookups = []
      const pathUpdatedFor = []

      // Update paths for pages, step, funnel when lookup path is updated
      const { data } = await FunnelPageServices.getFunnelPages({
        funnelId: funnel._id,
        locationId: funnel.locationId,
      })

      const funnelPages = data.filter(page => !page.deleted)

      let funnelUpdated = false
      // TAG: LOOKUPS
      // If no lookups found, create new lookups
      if (createNewLookups) {
        const funnelLookup = {
          type: FunnelLookupTypeENUM.FUNNEL,
          typeId: funnel._id,
          path: funnel.url,
          funnelId: funnel._id,
          locationId: funnel.locationId,
          domain,
        }

        const stepLookups = funnel.steps.map(step => {
          return {
            type: FunnelLookupTypeENUM.STEP,
            typeId: step.id,
            path: step.url,
            funnelId: funnel._id,
            locationId: funnel.locationId,
            domain,
          }
        })

        const pageLookups = funnelPages.map(page => {
          return {
            type: FunnelLookupTypeENUM.PAGE,
            typeId: page._id,
            path: page.url,
            funnelId: funnel._id,
            locationId: funnel.locationId,
            domain,
          }
        })

        lookups = [funnelLookup, ...stepLookups, ...pageLookups]
      } else {
        const {
          data: { data: savedLookups },
        } = await FunnelLookupServices.getAllLookups({
          funnelId: funnel._id,
          locationId: funnel.locationId,
        })
        lookups = savedLookups.filter(lookup => !isDomainLookup(lookup))
      }

      const newLookups = []
      const updatedLookups = []
      for (let i = 0; i < lookups.length; i++) {
        try {
          const lookup = lookups[i]
          // For lookup of funnel, update the path to as set by args
          const currentPath = lookup.path
          const uniqueCombinationExists = await checkForUniqueFunnelUrl({
            domain,
            path: currentPath,
            locationId,
          })

          let newLookupPath = currentPath

          if (!uniqueCombinationExists) {
            const uniqueUrl = await getUniqueFunnelUrl({
              domain,
              path: currentPath,
              locationId,
            })

            newLookupPath = getValidFunnelLookupUrl(uniqueUrl)
            pathUpdatedFor.push({
              type: lookup.type,
              typeId: lookup.typeId,
              newPath: newLookupPath,
            })
          }
          lookup.path = newLookupPath
          lookup.domain = domain

          if (createNewLookups)
            newLookups.push({
              ...lookup,
              path: newLookupPath,
              domain,
            })
          else
            updatedLookups.push({
              lookupId: lookup._id,
              path: newLookupPath,
              domain,
            })
        } catch (error) {
          console.error('Error while updating domain!', error)
        }
      }

      if (createNewLookups)
        await FunnelLookupServices.createMultipleFunnelLookups(newLookups)
      else
        await FunnelLookupServices.updateMultipleFunnelLookups(updatedLookups)

      const updatingNewPaths = pathUpdatedFor.map(
        async ({ type, typeId, newPath }) => {
          if (type === FunnelLookupTypeENUM.PAGE) {
            const page = funnelPages.find(p => p._id === typeId)
            if (page) {
              page.url = newPath
              await FunnelServices.updateFunnelPage({
                pageId: typeId,
                payload: { url: newPath },
              })
            }
          } else if (type === FunnelLookupTypeENUM.STEP) {
            const {
              data: { data: step },
            } = await FunnelServices.getFunnelStepById({
              funnelId: funnel._id,
              stepId: typeId,
            })
            if (step) {
              step.url = newPath
              await FunnelServices.updateFunnelStep({
                funnelId: funnel._id,
                payload: {
                  url: newPath,
                  stepId: step.id,
                },
              })
              funnelUpdated = true
            }
          } else if (type === FunnelLookupTypeENUM.FUNNEL) {
            funnel.url = newPath
            funnelUpdated = true
          }
        }
      )
      await Promise.all(updatingNewPaths)
      if (funnelUpdated) {
        await FunnelServices.updateFunnel({
          funnelId: funnel._id,
          payload: { url: funnel.url },
        })
      }

      if (pathUpdatedFor.length > 1) {
        alert(`${t('modals.urlsUpdated')}`)
      }
    } catch (error) {
      console.error(`Error in updating lookups ${error}`)
    }
  }

  const addDomainForFunnelOrErrorPage = async ({
    domain,
    page,
    createNewLookups,
  }) => {
    const { url, _id: domainId } = domain
    const {
      data: { data: funnel },
    } = await FunnelServices.getFunnelById({
      id: page.funnelId,
    })
    if (funnel && domainId && url) {
      const { data } = await FunnelServices.updateFunnel({
        funnelId: funnel._id,
        payload: {
          domainId,
        },
      })
      if (data.ok) {
        await updateDomainForAllFunnelLookups(
          funnel,
          funnel.url,
          url,
          createNewLookups
        )
      }
    }
  }

  const updateFunnelLookup = async (
    domainDetails: CreateDomainParams,
    lookup: FunnelLookup
  ): Promise<{ _data: FunnelLookup; _id: string }> => {
    const { url, defaultPageSelectedOption } = domainDetails
    const rootUrl = '/'
    try {
      if (defaultPageSelectedOption.funnelId && defaultPageSelectedOption.id) {
        if (lookup?._id) {
          const { data: updatedLookup } =
            await FunnelLookupServices.updateFunnelLookup({
              lookupId: lookup._id,
              payload: {
                funnelId: defaultPageSelectedOption.funnelId,
                typeId: defaultPageSelectedOption.stepId,
              },
            })
          return updatedLookup
        } else {
          const funnelLookup = {} as FunnelLookup
          funnelLookup.type = FunnelLookupTypeENUM.STEP
          funnelLookup.typeId = defaultPageSelectedOption.stepId
          funnelLookup.path = rootUrl
          funnelLookup.funnelId = defaultPageSelectedOption.funnelId
          funnelLookup.locationId = locationId
          funnelLookup.domain = url
          funnelLookup.funnelId = defaultPageSelectedOption.funnelId

          const { data: createdLookup } =
            await FunnelLookupServices.createFunnelLookup(funnelLookup)
          return createdLookup
        }
      } else {
        if (lookup?._id)
          await FunnelLookupServices.deleteFunnelLookup(lookup._id)
        return null
      }
    } catch (e) {
      console.error('Error updating lookup', e)
    }
  }

  const initialDomainUpdate = async (domainDetails: CreateDomainParams) => {
    try {
      const { url, errorPage, defaultPage, id } = domainDetails
      const {
        data: { data: domain },
      } = await FunnelDomainServices.getDomainById({ id, locationId })

      domain.name = url
      domain.defaultPage = defaultPage || ''
      domain.errorPage = errorPage || ''

      let lookup = {} as FunnelLookup
      try {
        const {
          data: { data },
        } = await FunnelLookupServices.getLookupByDomainAndPath({
          domain: url,
          path: '/',
          locationId,
        } as GetLookupByDomainAndPath)
        lookup = data
      } catch (e) {
        console.error(e)
      }

      await updateFunnelLookup(domainDetails, lookup)

      await FunnelDomainServices.updateDomain({
        domainId: domain._id,
        payload: {
          locationId,
          url,
          defaultPage: defaultPage,
          errorPage: errorPage,
        },
      })
    } catch (error) {
      console.error(error)
    }
  }

  return {
    addDomainForFunnelOrErrorPage,
    initialDomainUpdate,
  }
}
