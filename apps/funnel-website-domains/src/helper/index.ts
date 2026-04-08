import axios from 'axios'
import config from '../config'
import { DomainServices } from '../service/DomainService'
import {
  FunnelLookup,
  FunnelLookupServices,
  GetLookupByDomainAndPath,
} from '../service/FunnelLookupService'
import { Funnel, FunnelServices } from '../service/FunnelService'
import { cacheUpdateEvents, FunnelLookupType } from './const'

import {
  CacheUpdateEventParams,
  FunnelStep,
  FunnelStepsAvailable,
} from '../types'

export function getRandomNumber(): number {
  return Math.floor(1000 + Math.random() * 9000)
}

export async function updateCachingIndex(payload: CacheUpdateEventParams) {
  const {
    event_origin: locationId,
    index_type: indexType,
    isSplitTestPath = false,
  } = payload
  if (
    [
      cacheUpdateEvents.FORM_UPDATE,
      cacheUpdateEvents.SURVEY_UPDATE,
      cacheUpdateEvents.CALENDAR_UPDATE,
      cacheUpdateEvents.CUSTOM_VALUE_UPDATE,
      cacheUpdateEvents.CUSTOM_FIELD_UPDATE,
      cacheUpdateEvents.STRIPE_SETTINGS,
    ].includes(indexType)
  ) {
    const response = await DomainServices.getAllDomainsByLocationId({
      locationId,
    })
    payload.domains = response?.domains?.map(domain => domain.url)
  }
  try {
    await FunnelServices.funnelCacheClear(payload)
  } catch (error) {
    console.error(error)
  }

  if (!isSplitTestPath) {
    try {
      await DomainServices.invalidateCache({
        domains: payload.domains,
        event: indexType,
        locationId: locationId,
      })
    } catch (error) {
      console.error(error)
    }
  }
}

export const isURL = (url: string) => {
  if (!url || !url.length) return

  const regExp =
    /([--:\w?@%&+~#=]*\.[a-z]{2,4}\/{0,2})((?:[?&](?:\w+)=(?:\w+))+|[--:\w?@%&+~#=]+)?/
  const match = url.match(regExp)
  return match && match.length
}

export const isValidDomainName = (domainStr: string) => {
  // Allow only letters, numbers, hyphens, dots and latin chars
  const re = /^[a-zA-Z0-9-.\u00C0-\u017F]+$/
  return re.test(domainStr)
}

export const getValidFunnelLookupUrl = (url = '') => {
  if (!url || !url.length) {
    throw new Error(`Invalid URL for funnel lookup --> ${url}`)
  }

  if (url.startsWith('/')) return url

  return `/${url}`
}

export const isDomainLookup = (lookup: FunnelLookup) => {
  if (lookup.type === FunnelLookupType.Domain) return true

  // Currently Root url lookup is added as Step type
  if (
    lookup.domain &&
    lookup.path === '/' &&
    lookup.type === FunnelLookupType.Step
  )
    return true

  return false
}

export const checkForUniqueFunnelUrl = async (
  params: GetLookupByDomainAndPath
) => {
  try {
    const {
      data: { unique },
    } = await FunnelLookupServices.checkUniqueUrl(params)
    return !!unique
  } catch (error) {
    console.error(error)
  }
}

export const getUniqueFunnelUrl = async (params: {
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

export const getFunnelList = (funnels: Array<Funnel>) => {
  return funnels.reduce((allSteps: Array<FunnelStepsAvailable>, f: Funnel) => {
    const funnelSteps = f.steps
    const parsedFunnelSteps = funnelSteps.map((s: FunnelStep) => {
      const funnelId = f._id
      const stepId = s.id
      return {
        id: `${funnelId}-${stepId}`,
        stepId,
        funnelId,
        label: `${f.name} / ${s.name}`,
        value: stepId,
        domainId: f.domainId,
      }
    })

    return [...allSteps, ...parsedFunnelSteps]
  }, [])
}
