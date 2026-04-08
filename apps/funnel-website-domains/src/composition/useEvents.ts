import { CreateDomainParams, DomainServices } from '@/service/DomainService'
import {
  FunnelLookup,
  FunnelLookupServices,
  GetLookupByDomainAndPath,
} from '@/service/FunnelLookupService'
import { Funnel, FunnelServices } from '@/service/FunnelService'
import { inject, ref } from 'vue'
import {
  checkForUniqueFunnelUrl,
  getUniqueFunnelUrl,
  getValidFunnelLookupUrl,
  isDomainLookup,
  updateCachingIndex,
} from '../helper'
import { FunnelLookupType, cacheUpdateEvents } from '../helper/const'

import config from '@/config'
import { FunnelPageServices } from '@/service/FunnelPageServices'
import { useNotification } from '@gohighlevel/ghl-ui'
import { useVueI18n } from '../plugin/vue-i18n'
import { useRoute } from 'vue-router'

export function useEvents() {
  const store = inject<any>('store')
  const notification = useNotification()
  const emitter = inject<any>('emitter')
  const route = useRoute()
  const t = useVueI18n()

  const processing = ref(false)
  const locationId = route?.params?.location_id ?? ''
  const companyId = store.company.id

  const delay = (wait: number) =>
    new Promise(resolve => setTimeout(resolve, wait))

  const sendNotification = (params: {
    title: string
    description?: string
    type?: 'default' | 'error' | 'info' | 'success' | 'warning'
  }) => {
    notification.create({
      ...params,
      duration: 5000,
    })
  }

  const createNewDomain = async (createDomainParams: CreateDomainParams) => {
    const { url } = createDomainParams
    const domainUrl = url.trim().toLowerCase()
    if (domainUrl === config.cnameRedirectURL) {
      return { error: true, message: `${t('errors.invalidDomain')}` }
    }
    // duplicated checking of domains across the locations under same company id
    const {
      data: {
        isDomainExistOverOtherAccounts,
        defaultDomainIsSet,
        isAlreadyExistUnderLocation,
      },
    } = await DomainServices.checkForUniqueDomain({
      domain: url,
      locationId,
      companyId,
    })
    if (isAlreadyExistUnderLocation) {
      return emitter.emit('create:domain', {
        error: true,
        message: `${t('errors.domainAlreadyExists')}`,
      })
    }
    if (isDomainExistOverOtherAccounts) {
      return emitter.emit('create:domain', {
        error: true,
        message: `${t('errors.domainAlreadyExistsInOtherLocation')}`,
      })
    }

    const subdomain = domainUrl.split('.')[0]
    const domainNotLinkedErrorMessage = `${t('errors.cNameNotFound', {
      subdomain,
      cnameRedirectURL: config.cnameRedirectURL,
      serverIpAddress: config.serverIPAddress,
    })}`
    try {
      const {
        data: { state },
      } = await DomainServices.validateDomain(url, locationId)
      delete createDomainParams.defaultPageSelectedOption
      if (state === 'CONNECTED') {
        const { data } = await DomainServices.createDomain({
          ...createDomainParams,
          defaultDomain: !defaultDomainIsSet,
        })
        const params = {
          locationId,
          domain: url,
        }
        try {
          await DomainServices.attachDomain(params)
          return emitter.emit('create:domain', {
            success: true,
            domain: {
              defaultDomain: data._data.default_domain,
              errorPage: data._data.error_page,
              companyId: data._data.company_id,
              locationId: data._data.location_id,
              defaultPage: data._data.default_page,
              robotsTxtCode: data._data.robots_txt_code,
              url: data._data.url,
              steps: data._data.steps,
              _id: data._id,
            },
          })
        } catch (error) {
          console.error(error)
          return emitter.emit('create:domain', {
            error: true,
            message: `${t('errors.attachDomainFailed')}`,
          })
        }
      } else {
        console.error('cname is not mapped properly')
        return emitter.emit('create:domain', {
          error: true,
          message: `${domainNotLinkedErrorMessage}`,
        })
      }
    } catch (error) {
      console.error('error while checking cname --> ', error)
      return emitter.emit('create:domain', {
        error: true,
        message: '',
      })
    }
  }

  const updateDomain = async (domainDetails: CreateDomainParams) => {
    try {
      const {
        url,
        robotsTxtCode,
        defaultPageSelectedOption,
        id,
        errorPage,
        defaultPage,
      } = domainDetails
      const {
        data: { data: domain },
      } = await DomainServices.getDomainById({ id, locationId })
      let additional_routes = []
      const rootUrl = '/'

      let lookup = {} as FunnelLookup
      try {
        const {
          data: { data },
        } = await FunnelLookupServices.getLookupByDomainAndPath({
          domain: url,
          path: rootUrl,
          locationId,
        } as GetLookupByDomainAndPath)

        lookup = data
      } catch (e) {
        console.error(e)
      }
      if (
        domain.defaultPage &&
        domain.defaultPage != defaultPageSelectedOption.stepId
      ) {
        await checkAndResetSplitTestData(domain, lookup)
      }

      const updatedLookupResponse = await updateFunnelLookup(
        domainDetails,
        lookup
      )
      let updatedLookup = {} as FunnelLookup
      if (updatedLookupResponse) {
        const { _data, _id } = updatedLookupResponse
        updatedLookup = {
          ..._data,
          _id,
        }
      }
      await DomainServices.updateDomain({
        domainId: domain._id,
        payload: {
          locationId,
          url,
          defaultPage: defaultPageSelectedOption.stepId,
          robotsTxtCode,
          errorPage,
        },
      })
      domain.defaultPage = defaultPageSelectedOption.stepId
      if (domain.defaultPage?.length && updatedLookup?._id) {
        const {
          data: { data: funnel },
        } = await FunnelServices.getFunnelById({
          id: defaultPageSelectedOption.funnelId,
        })
        const {
          data: { data: funnelStep },
        } = await FunnelServices.getFunnelStepById({
          funnelId: funnel._id,
          stepId: defaultPageSelectedOption.stepId,
        })

        if (funnelStep.split === true && funnelStep.routeAllRequests) {
          additional_routes = [
            ...funnelStep.additionalRoutes,
            {
              lookup_id: updatedLookup?._id,
              domain: url,
              path: '/',
            },
          ]
          await FunnelServices.updateFunnelStep({
            funnelId: funnel._id,
            payload: {
              stepId: funnelStep.id,
              additional_routes,
            },
          })
        }
      }
      return emitter.emit('update:domainsList', {
        success: true,
        defaultPage,
        errorPage,
        url,
      })
    } catch (error) {
      console.error(error)
      return emitter.emit('update:domainsList', {
        error: true,
        message: error,
      })
    }
  }

  const checkAndResetSplitTestData = async (
    domainDetails: CreateDomainParams,
    domainRootLookup: FunnelLookup
  ) => {
    try {
      if (!domainRootLookup || !domainRootLookup.funnelId) return

      const {
        data: { data: funnel },
      } = await FunnelServices.getFunnelById({
        id: domainRootLookup.funnelId,
      })

      const {
        data: { data: funnelStep },
      } = await FunnelServices.getFunnelStepById({
        funnelId: funnel._id,
        stepId: domainRootLookup.typeId,
      })

      if (funnelStep.split === true) {
        let additional_routes = []
        const {
          data: { data: allLookups },
        } = await FunnelLookupServices.getAllLookups({
          funnelId: funnel._id,
          locationId,
        })
        const controlLookup = allLookups.find(
          x => x.domain === domainDetails.url && x.typeId == funnelStep.pages[0]
        )
        // Delete Control lookup
        if (controlLookup)
          await FunnelLookupServices.deleteFunnelLookup(controlLookup._id)
        const variationLookup = allLookups.find(
          x => x.domain === domainDetails.url && x.typeId == funnelStep.pages[1]
        )

        // Delete variation lookup
        if (variationLookup)
          await FunnelLookupServices.deleteFunnelLookup(variationLookup._id)

        additional_routes = funnelStep.additionalRoutes?.filter(
          x => x.domain !== domainDetails.url
        )
        await FunnelServices.updateFunnelStep({
          funnelId: funnel._id,
          payload: {
            stepId: funnelStep.id,
            additional_routes,
          },
        })
        await clearCache({
          event: 'edit',
          domain: `split.testing.${domainDetails.url}`,
          isSplitTestPath: true,
        })
      }
    } catch (e) {
      console.error(e)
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
          funnelLookup.type = FunnelLookupType.Step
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

  const clearCache = async (params?: {
    event: string
    domain: string
    isSplitTestPath?: boolean
  }) => {
    if (params?.event === 'edit' || params?.event === 'delete') {
      await updateCachingIndex({
        index_type: cacheUpdateEvents.DOMAIN_UPDATE,
        event_origin: locationId,
        domains: [params.domain],
        isSplitTestPath: params?.isSplitTestPath,
      })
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
          type: FunnelLookupType.Funnel,
          typeId: funnel._id,
          path: funnel.url,
          funnelId: funnel._id,
          locationId: funnel.locationId,
          domain,
        }

        const stepLookups = funnel.steps.map(step => {
          return {
            type: FunnelLookupType.Step,
            typeId: step.id,
            path: step.url,
            funnelId: funnel._id,
            locationId: funnel.locationId,
            domain,
          }
        })

        const pageLookups = funnelPages.map(page => {
          return {
            type: FunnelLookupType.Page,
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
          if (type === FunnelLookupType.Page) {
            const page = funnelPages.find(p => p._id === typeId)
            if (page) {
              page.url = newPath
              await FunnelServices.updateFunnelPage({
                pageId: typeId,
                payload: { url: newPath },
              })
            }
          } else if (type === FunnelLookupType.Step) {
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
          } else if (type === FunnelLookupType.Funnel) {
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

  return {
    processing,
    delay,
    createNewDomain,
    updateDomain,
    clearCache,
    addDomainForFunnelOrErrorPage,
    sendNotification,
  }
}
