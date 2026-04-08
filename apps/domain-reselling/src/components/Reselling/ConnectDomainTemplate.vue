<script setup lang="ts">
import { useEnableDomainPurchase } from '@/composition/useEnableDomainPurchase'
import { helpLinksForDomainConnect, PRODUCT_ROUTES } from '@/helper/const'
import { useVueI18n } from '@/plugin/vue-i18n'
import { ConnectedProductService } from '@/service/ConnectedProductService'
import {
  DomainHub, DOMAIN_HUB_CONNECTED_PRODUCT_TYPE
} from '@/types/domain-hub'
import {
  CustomBuilderWebsiteIcon,
  CustomLeadsCountTypeIcon
} from '@gohighlevel/ghl-icons/24/custom'
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  Globe02Icon,
  HelpCircleIcon,
  LinkExternal01Icon,
  Mail01Icon
} from '@gohighlevel/ghl-icons/24/outline'
import {
  UIButton,
  UIDisplaySmSemibold,
  UISkeleton,
  UITextMdMedium,
  UITextSmMedium
} from '@gohighlevel/ghl-ui'
import { computed, h, onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import WordpressIcon from '../../../assets/svg/wordpress.svg'
import FunnelWebsiteTemplate from '../Templates/FunnelWebsiteTemplate.vue'
import ProductFormWrapper from '../Templates/ProductFormWrapper.vue'
import PurchaseOrTransferInBenefitsAlert from './PurchaseOrTransferInBenefitsAlert.vue'
type CardDetail = {
  icon: any
  text: string
  key: DOMAIN_HUB_CONNECTED_PRODUCT_TYPE
  actionType: string
  isEnabled: boolean
  isLoading: boolean
}

const emit = defineEmits<{
  (event: 'onShowHome'): void
  (event: 'onShowDomainDetails', details: DomainHub): void
  (event: 'onShowPurchaseView'): void
}>()

const props = defineProps<{
  domainDetails?: DomainHub
}>()

const t = useVueI18n()
const router = useRouter()
const route = useRoute()
const locationId = route?.params?.location_id as string
const selectedProductType = ref<DOMAIN_HUB_CONNECTED_PRODUCT_TYPE | null>(null)

const cardDetails = ref([
  {
    icon: Globe02Icon,
    text: `${t('funnel')}/${t('website')}/${t('store')}/${t('blog')}/${t(
      'webinar'
    )}`,
    key: DOMAIN_HUB_CONNECTED_PRODUCT_TYPE.SITES,
    actionType: 'details',
    isEnabled: true,
    isLoading: false,
  },
  {
    icon: Mail01Icon,
    text: t('email'),
    key: DOMAIN_HUB_CONNECTED_PRODUCT_TYPE.EMAIL_ISV,
    actionType: 'new_tab',
    isEnabled: true,
    isLoading: false,
  },
  {
    icon: h('img', { src: WordpressIcon }) as any,
    text: t('wordpress'),
    key: DOMAIN_HUB_CONNECTED_PRODUCT_TYPE.WORDPRESS,
    actionType: 'new_tab',
    isEnabled: true,
    isLoading: false,
  },
  {
    icon: CustomBuilderWebsiteIcon,
    text: t('clientPortal'),
    key: DOMAIN_HUB_CONNECTED_PRODUCT_TYPE.CLIENT_PORTAL,
    actionType: 'new_tab',
    isEnabled: true,
    isLoading: false,
  },
  {
    icon: CustomLeadsCountTypeIcon,
    text: t('brandedDomain'),
    key: DOMAIN_HUB_CONNECTED_PRODUCT_TYPE.BRANDED_DOMAIN,
    actionType: 'new_tab',
    isEnabled: true,
    isLoading: false,
  },
])

const buttonAction = (data: CardDetail) => {
  switch (data.key) {
    case DOMAIN_HUB_CONNECTED_PRODUCT_TYPE.SITES:
      selectedProductType.value = DOMAIN_HUB_CONNECTED_PRODUCT_TYPE.SITES
      break
    case DOMAIN_HUB_CONNECTED_PRODUCT_TYPE.EMAIL_ISV:
      router.push({
        name: 'location-add-domain',
        params: { location_id: locationId },
      })
      break
    case DOMAIN_HUB_CONNECTED_PRODUCT_TYPE.BRANDED_DOMAIN:
      router.push({
        name: PRODUCT_ROUTES[DOMAIN_HUB_CONNECTED_PRODUCT_TYPE.BRANDED_DOMAIN],
        params: { location_id: locationId },
      })
      break
    case DOMAIN_HUB_CONNECTED_PRODUCT_TYPE.CLIENT_PORTAL:
      router.push({
        name: PRODUCT_ROUTES[DOMAIN_HUB_CONNECTED_PRODUCT_TYPE.CLIENT_PORTAL],
        params: { location_id: locationId },
      })
      break
    case DOMAIN_HUB_CONNECTED_PRODUCT_TYPE.WORDPRESS:
      router.push({
        name: PRODUCT_ROUTES[DOMAIN_HUB_CONNECTED_PRODUCT_TYPE.WORDPRESS],
        params: { location_id: locationId },
      })
      break
  }
}

const backToHome = () => {
  if (props.domainDetails) {
    emit('onShowDomainDetails', props.domainDetails)
  } else {
    emit('onShowHome')
  }

  // Remove domainConnect from query so that if user reloads the page,
  // they are not redirected to the connect page
  if (route?.query?.domainConnect === 'true') {
    const newQuery = { ...route.query }
    delete newQuery.domainConnect
    const searchParams = new URLSearchParams(newQuery).toString()
    window.history.replaceState(
      {},
      '',
      searchParams ? `?${searchParams}` : window.location.pathname
    )
  }
}


  const { isFeatureEnabled, isFeatureEnabledAtCompanyLevel } = useEnableDomainPurchase()

  const fetchWordpressDetails = async () => {
    const wordpressCard = cardDetails.value.find(card => card.key === DOMAIN_HUB_CONNECTED_PRODUCT_TYPE.WORDPRESS)
    try {
      wordpressCard.isLoading = true
      const { data: res } = await ConnectedProductService.fetchWordpressDetails(locationId)
      if (!res?.offeringEnabled) {
        wordpressCard.isEnabled = false
      }
    } catch (error) {
      wordpressCard.isEnabled = false
      console.error(error)
    } finally {
      wordpressCard.isLoading = false
    }
  }

  const fetchLocationDetails = async () => {
    const emailCard = cardDetails.value.find(card => card.key === DOMAIN_HUB_CONNECTED_PRODUCT_TYPE.EMAIL_ISV)
    try {
      emailCard.isLoading = true
      const { data: res } = await ConnectedProductService.fetchLocationDetails(locationId)
      if (!res?.location?.emailIsvSettings?.hasLcEmail) {
        emailCard.isEnabled = false
      }
    } catch (error) {
      emailCard.isEnabled = false
      console.error(error)
    } finally {
      emailCard.isLoading = false
    }
  }

  onMounted(() => {
    fetchWordpressDetails()
    fetchLocationDetails()

    // Auto-select SITES when domainConnect=true in URL
    if (route?.query?.domainConnect === 'true') {
      selectedProductType.value = DOMAIN_HUB_CONNECTED_PRODUCT_TYPE.SITES
    }
  })

  const shouldShowPurchaseBanner = computed(() => {
    return isFeatureEnabled.value && isFeatureEnabledAtCompanyLevel.value
  })
</script>

<template>
  <div>
    <UIButton @click="backToHome" id="back-to-home" :text="true">
      <ArrowLeftIcon class="w-4 h-4 mr-2" />
      <UITextSmMedium>{{ t('backToDomains') }}</UITextSmMedium>
    </UIButton>
    <div v-if="selectedProductType === DOMAIN_HUB_CONNECTED_PRODUCT_TYPE.SITES">
      <ProductFormWrapper :product="DOMAIN_HUB_CONNECTED_PRODUCT_TYPE.SITES">
        <template #content>
          <FunnelWebsiteTemplate :domain-details="domainDetails" @showHome="backToHome" />
        </template>
      </ProductFormWrapper>
    </div>
    <div v-else class="mt-3 flex flex-col gap-4">
      <!-- Connect Domain Header -->
      <div class="flex items-center justify-between">
        <div class="flex items-center">
          <UIDisplaySmSemibold class="text-gray-900">{{
            t('connectDomain')
          }}</UIDisplaySmSemibold>
        </div>
        <div class="flex items-center gap-2 cursor-pointer">
          <a
            class="flex items-center gap-2 cursor-pointer"
            :href="helpLinksForDomainConnect.connect_domain"
            target="_blank"
            data-testid="help-doc-link-connect-domain"
            :aria-label="t('domainConnectTemplate.watchHelpDocAriaLabel')"
          >
            <div><HelpCircleIcon class="w-4 h-4 text-gray-600" /></div>
            <div>
              <UITextSmMedium class="text-gray-600 font-semibold">{{
                t('domainTransfer.learnMore')
              }}</UITextSmMedium>
            </div></a
          >
        </div>
      </div>
      <!-- Purchase or Transfer in Alert -->
      <PurchaseOrTransferInBenefitsAlert
        :shouldShowPurchaseBanner="shouldShowPurchaseBanner"
        @on-show-purchase-view="emit('onShowPurchaseView')"
      />
      <!-- Connect Domain Cards -->
      <div class="flex flex-col gap-3">
        <template v-for="card in cardDetails" :key="card.text">
          <div v-if="card.isEnabled" class="h-[88px] bg-white rounded-lg flex items-center">
            <div class="flex items-center justify-between w-full px-3">
              <div v-if="card.isLoading" class="flex items-center gap-3">
                <UISkeleton class="w-6 h-6" :circle="true" :animated="true" />
                <UISkeleton class="w-32 h-5" :animated="true" />
              </div>
              <UITextMdMedium v-else class="flex items-center gap-3">
                <Component :is="card.icon" class="w-6 h-6" />
                {{ card.text }}
              </UITextMdMedium>

              <div v-if="card.isLoading">
                <UISkeleton class="w-24 h-10" :animated="true" />
              </div>
              <UIButton
                v-else
                @click="buttonAction(card)"
                :id="`connect-button-${card.key}`"
                :data-testid="`connect-button-${card.key}`"
                type="tertiary"
              >
                <UITextSmMedium class="flex items-center gap-3"
                  >{{ t('connect') }}
                  <ArrowRightIcon
                    v-if="card.actionType === 'details'"
                    class="w-4 h-4"
                  />
                  <LinkExternal01Icon v-else class="w-4 h-4" />
                </UITextSmMedium>
              </UIButton>
            </div>
          </div>
        </template>
      </div>
    </div>
  </div>
</template>

<style scoped></style>
