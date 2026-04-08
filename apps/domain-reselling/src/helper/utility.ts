import {
  DOMAIN_CONNECT_PRODUCT_TYPES,
  DnsRecordTypeENUM,
  RENEWAL_STATUS,
} from '@/types/domain'

import config from '@/config'
import { CreateDnsRecordInterface } from '@/service/DomainService'
import dayjs from 'dayjs'
import { getSubdomain } from 'tldts'

export const secondsToReadableFormat = (seconds: number) => {
  const minutes = Math.floor(seconds / 60)
  if (minutes === 0) {
    return `Auto`
  } else if (minutes < 60) {
    return `${minutes} min`
  } else if (minutes >= 60 && minutes < 1440) {
    const hours = Math.floor(minutes / 60)
    return `${hours} hr`
  } else if (minutes >= 1440) {
    const days = Math.floor(minutes / 1440)
    return `${days} day`
  }
}

export const getTemplateRecords = (payload: {
  type: DOMAIN_CONNECT_PRODUCT_TYPES
  domain: string
  addRootOrWWW?: boolean
}): CreateDnsRecordInterface[] => {
  const subDomain = getSubdomain(payload.domain)
  switch (payload.type) {
    case DOMAIN_CONNECT_PRODUCT_TYPES.FUNNELWEBSITE: {
      const records: CreateDnsRecordInterface[] = []
      records.push({
        name: subDomain || '@',
        type: subDomain ? DnsRecordTypeENUM.CNAME : DnsRecordTypeENUM.A,
        content: subDomain
          ? config.FUNNEL_CNAME_ADDRESS
          : config.FUNNEL_SERVER_IP_ADDRESS,
      })

      if (payload.addRootOrWWW) {
        records.push({
          name: subDomain ? '@' : 'www',
          type: subDomain ? DnsRecordTypeENUM.A : DnsRecordTypeENUM.CNAME,
          content: subDomain
            ? config.FUNNEL_SERVER_IP_ADDRESS
            : config.FUNNEL_CNAME_ADDRESS,
        })
      }
      return records
    }
    default:
      return []
  }
}

export const formatDate = (date: Date) => {
  return dayjs(date).format('MMM DD, YYYY h:mm A')
}

export interface DomainRenewalDetails {
  renewAt?: Date
  expiryAt?: Date
}

export const getDomainRenewalStatus = (
  details: DomainRenewalDetails | null | undefined
): RENEWAL_STATUS | null => {
  if (!details?.expiryAt) {
    return null
  }

  const currentDate = dayjs()
  const renewAt = dayjs(details.expiryAt)
    .subtract(1, 'month')
    .subtract(7, 'days')
  const expiryAt = dayjs(details.expiryAt)

  const diffInMonths = expiryAt.diff(currentDate, 'month')
  const remainingDays = expiryAt.diff(
    currentDate.add(diffInMonths, 'month'),
    'day'
  )

  if (currentDate.isAfter(renewAt)) {
    if (diffInMonths === 1 && remainingDays === 6) {
      return RENEWAL_STATUS.FIRST_ATTEMPT_FAILED
    } else if (diffInMonths === 1 && remainingDays === 5) {
      return RENEWAL_STATUS.SECOND_ATTEMPT_FAILED
    } else if (
      (diffInMonths === 1 && remainingDays <= 4) ||
      diffInMonths === 0
    ) {
      return RENEWAL_STATUS.AUTO_RENEW_FAILED
    }
  }

  return null
}
