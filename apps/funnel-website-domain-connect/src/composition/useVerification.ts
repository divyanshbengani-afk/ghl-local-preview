import { SendDomainConnectPayloadInterface, TEMPLATE_LOOKUP } from '@/types'
import { getRootDomainIP, getSubDomainUrl } from '@/utility'
import { getCurrentInstance, inject, reactive, ref } from 'vue'

import { DomainConnectServices } from '@/service/DomainConnectService'
import { useVueI18n } from '../plugin/vue-i18n'
import { useEvent } from './useEvent'
import { useRoute } from 'vue-router'

export const useVerification = () => {
  const emitter = inject<any>('emitter')
  const t = useVueI18n()
  const isErrorVerifyingDomain = reactive({
    state: false,
    errorMessage: '',
    helpDocLink: undefined,
  })
  const isLoading = ref(false)
  const route = useRoute()
  const locationId = route?.params?.location_id as string
  const componentInstance = getCurrentInstance()
  const { delay } = useEvent()

  const verifyAndAttachedSsl = async (
    payload: SendDomainConnectPayloadInterface
  ) => {
    await delay(20 * 1000) // 20sec delay
    try {
      const { data } = await DomainConnectServices.migrateDNSRecords({
        domain:
          payload.template === TEMPLATE_LOOKUP.cname
            ? `${payload.subdomain}.${payload.domain}`
            : payload.domain,
        productArea: payload.team,
        template: payload.template,
        locationId,
      })
      if (data.success) {
        isErrorVerifyingDomain.state = false
        isErrorVerifyingDomain.errorMessage = ''
        emitter.emit('onMigrateSuccessfully')
        componentInstance.emit('closeModal')
      } else {
        isErrorVerifyingDomain.state = true
        isErrorVerifyingDomain.errorMessage = payload.subdomain
          ? t('cNameNotFound', {
              cnameURL: await getSubDomainUrl({
                productTeam: payload.team,
                domain: `${payload.subdomain}.${payload.domain}`,
                locationId,
              }),
            })
          : t('apexNotFound', { apexIP: getRootDomainIP(payload.team) })
      }
    } catch (err) {
      isErrorVerifyingDomain.state = true
      isErrorVerifyingDomain.errorMessage = ''
      console.error(err)
    } finally {
      isLoading.value = false
    }
  }

  const onAuthorized = (
    payload: SendDomainConnectPayloadInterface,
    isMigrating: boolean
  ) => {
    isLoading.value = true
    isErrorVerifyingDomain.state = false
    isErrorVerifyingDomain.errorMessage = ''
    if (isMigrating) {
      verifyAndAttachedSsl(payload)
    } else {
      emitter.emit('onSendDomainConnectPayload', payload)
    }
  }

  const onReceivedConfirmation = (payload: {
    flag: boolean
    errorMessage?: string
    helpDocLink?: string
  }) => {
    if (payload.flag) {
      isLoading.value = false
      isErrorVerifyingDomain.state = false
      isErrorVerifyingDomain.errorMessage = undefined
      isErrorVerifyingDomain.helpDocLink = undefined
    } else {
      isLoading.value = false
      isErrorVerifyingDomain.state = true
      isErrorVerifyingDomain.errorMessage = payload.errorMessage ?? ''
      isErrorVerifyingDomain.helpDocLink = payload.helpDocLink
    }
  }

  return {
    onAuthorized,
    onReceivedConfirmation,
    isErrorVerifyingDomain,
    isLoading,
  }
}
