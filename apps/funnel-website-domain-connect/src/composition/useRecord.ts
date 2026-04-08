import {
  DomainConnectServices,
  DomainPreCheckParams,
} from '@/service/DomainConnectService'
import {
  DOMAIN_CONNECT_PRODUCT_TYPES,
  DOMAIN_CONNECT_PROVIDERS,
  RecordTableInterface,
  TEMPLATE_LOOKUP,
} from '@/types'
import { getRootDomainIP, getSubDomainUrl } from '@/utility'
import { inject, ref } from 'vue'
import { useRoute } from 'vue-router'

import { EmailService } from '@/service/EmailService'

export const useRecord = () => {
  const route = useRoute()
  const store = inject<any>('store')
  const isProcessing = ref(false)
  const authorizeUrl = ref<string>()
  const recordTableData = ref<RecordTableInterface[]>([])
  const domainPreCheckResult = ref<{
    conflict: boolean
    message: string
    helpDocLink: string
    connectedToOtherLocation?: boolean
    conflictType: string
    conflictingProduct?: string
    fullDomain?: string
  }>({
    conflict: false,
    message: '',
    helpDocLink: '',
    connectedToOtherLocation: false,
    conflictType: '',
    conflictingProduct: '',
    fullDomain: '',
  })

  const locationId = route?.params?.location_id as string
  const companyId = store?.state?.company?.company?.id ?? ''

  const fetchEmailRecord = async (payload: {
    domain: string
    subDomainValue?: string
    provider: DOMAIN_CONNECT_PROVIDERS
  }) => {
    try {
      const domain = payload.subDomainValue
        ? `${payload.subDomainValue}.${payload.domain}`
        : payload.domain
      const { data } = await EmailService.getEmailISVDomainRecords({
        domain,
        locationId,
        companyId: locationId ? undefined : companyId,
      })
      recordTableData.value = [
        ...(data?.sendingDnsRecords ?? []),
        ...(data?.receivingDnsRecords ?? []),
        ...([
          DOMAIN_CONNECT_PROVIDERS.HIGHLEVEL,
          DOMAIN_CONNECT_PROVIDERS.CLOUDFLARE,
        ].includes(payload.provider) && data?.dmarcRecord
          ? [data.dmarcRecord]
          : []),
      ].map(record => ({
        record: record?.recordType ?? '',
        host: record?.host ?? '',
        value: record?.value ?? '',
      }))
    } catch (err) {
      recordTableData.value = []
      console.error(err)
    }
  }

  const getEmailPayload = (payload: {
    provider: DOMAIN_CONNECT_PROVIDERS
    domain: string
    subDomainValue?: string
  }) => {
    const mxArray = recordTableData.value?.filter(
      entry => entry?.record === 'MX'
    )
    const txtArray = recordTableData.value?.filter(
      entry => entry?.record === 'TXT'
    )
    const cnameObj = recordTableData.value?.find(
      entry => entry?.record === 'CNAME'
    )
    const cnameValue = cnameObj?.value ?? ''
    const domain = payload.domain
    const host = payload.subDomainValue ? payload.subDomainValue : undefined
    const mxHost1 = '@'
    const mxHost2 = '@'
    const mxValue1 = mxArray?.[0]?.value ?? ''
    const mxValue2 = mxArray?.[1]?.value ?? ''

    const dynamicTXT = txtArray.find(
      record => record.host !== '@' && record.host !== host
    )
    const staticTXT = txtArray.find(
      record => record.host === '@' || record.host === host
    )
    const dmarcRecord = txtArray?.find(record =>
      record.host.startsWith('_dmarc')
    )

    const txtHost1 = host
      ? dynamicTXT?.host?.replace(`.${host}`, '') ?? ''
      : dynamicTXT?.host ?? ''

    const txtValue1 = dynamicTXT?.value ?? ''
    const txtValue2 = staticTXT?.value ?? ''
    const dmarcValue = dmarcRecord?.value ?? ''

    return {
      cnameValue,
      domain,
      host,
      mxHost1,
      mxHost2,
      mxValue1,
      mxValue2,
      txtHost1,
      txtValue1,
      txtValue2,
      dmarcValue,
    }
  }

  const fetchAuthorizationUrl = async (payload: {
    template: TEMPLATE_LOOKUP
    team: DOMAIN_CONNECT_PRODUCT_TYPES
    domain: string
    provider: DOMAIN_CONNECT_PROVIDERS
    subDomainValue?: string
  }) => {
    try {
      if (payload.template === TEMPLATE_LOOKUP.aCname) {
        const { data } =
          await DomainConnectServices.initDomainConnectRootDomainAndCNameRecord(
            {
              cnameValue: await getSubDomainUrl({
                domain: `${payload.subDomainValue}.${payload.domain}`,
                productTeam: payload.team,
                locationId,
              }),
              domain: payload.domain,
              IP: getRootDomainIP(payload.team),
            }
          )
        authorizeUrl.value = data.ok.href
      } else if (payload.template === TEMPLATE_LOOKUP.a) {
        const { data } =
          await DomainConnectServices.initDomainConnectRootDomain({
            domain: payload.domain,
            IP: getRootDomainIP(payload.team),
          })
        authorizeUrl.value = data.ok.href
      } else if (payload.template === TEMPLATE_LOOKUP.cname) {
        const { data } = await DomainConnectServices.initDomainConnectCname({
          cnameValue: await getSubDomainUrl({
            domain: `${payload.subDomainValue}.${payload.domain}`,
            productTeam: payload.team,
            locationId,
          }),
          domain: payload.domain,
          host: payload.subDomainValue,
        })
        authorizeUrl.value = data.ok.href
      } else if (payload.template === TEMPLATE_LOOKUP.email) {
        // Entries to be filled by the email team
        const { data } = await DomainConnectServices.initDomainConnectEmail(
          getEmailPayload({
            domain: payload.domain,
            provider: payload.provider,
            subDomainValue: payload.subDomainValue,
          })
        )
        authorizeUrl.value = data.ok.href
      } else if (payload.template === TEMPLATE_LOOKUP.aTxtSsl) {
        // Entries to be filled by the wordpress team
      }
    } catch (err) {
      authorizeUrl.value = undefined
      console.error('Error getting Records')
    }
  }

  const addRecords = async (payload: {
    template: TEMPLATE_LOOKUP
    team: DOMAIN_CONNECT_PRODUCT_TYPES
    subDomainValue: string
    domain: string
    provider: DOMAIN_CONNECT_PROVIDERS
  }) => {
    isProcessing.value = true
    if (payload.template === TEMPLATE_LOOKUP.email) {
      // Entries to be filled by the email team
      await fetchEmailRecord({
        domain: payload.domain,
        subDomainValue: payload.subDomainValue,
        provider: payload.provider,
      })
    } else if (payload.template === TEMPLATE_LOOKUP.aCname) {
      recordTableData.value.push({
        record: 'A',
        host: '@',
        value: getRootDomainIP(payload.team),
      })
      recordTableData.value.push({
        record: 'CNAME',
        host: payload.subDomainValue,
        value: await getSubDomainUrl({
          domain: `${payload.subDomainValue}.${payload.domain}`,
          productTeam: payload.team,
          locationId,
        }),
      })
    } else if (payload.template === TEMPLATE_LOOKUP.a) {
      recordTableData.value.push({
        record: 'A',
        host: '@',
        value: getRootDomainIP(payload.team),
      })
    } else if (payload.template === TEMPLATE_LOOKUP.cname) {
      recordTableData.value.push({
        record: 'CNAME',
        host: payload.subDomainValue,
        value: await getSubDomainUrl({
          domain: `${payload.subDomainValue}.${payload.domain}`,
          productTeam: payload.team,
          locationId,
        }),
      })
    }
    isProcessing.value = false
  }

  const resetRecords = () => {
    recordTableData.value = []
    authorizeUrl.value = undefined
  }

  const fetchDomainPreCheck = async (payload: DomainPreCheckParams) => {
    try {
      const { data } = await DomainConnectServices.domainPreCheck(payload)
      domainPreCheckResult.value = {
        conflict: data?.conflict ?? false,
        message: data?.message ?? '',
        helpDocLink: data?.helpDocLink ?? '',
        connectedToOtherLocation: data?.connectedToOtherLocation ?? false,
        conflictType: data?.conflictType ?? '',
        conflictingProduct: data?.conflictingProduct ?? '',
        fullDomain: data?.fullDomain ?? '',
      }
    } catch (err) {
      console.error(err)
    }
  }

  return {
    recordTableData,
    addRecords,
    resetRecords,
    fetchAuthorizationUrl,
    fetchDomainPreCheck,
    domainPreCheckResult,
    authorizeUrl,
    isProcessing,
  }
}
