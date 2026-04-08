<script setup lang="ts">
  import { useEnableDomainPurchase } from '@/composition/useEnableDomainPurchase'
  import { agencyCarouselItems, locationCarouselItems } from '@/helper/const'
  import { useVueI18n } from '@/plugin/vue-i18n'
  import { CheckIcon, HelpCircleIcon, LogIn01Icon, ShoppingCart03Icon } from '@gohighlevel/ghl-icons/24/outline'
  import { UIButton, UICard, UICarousel, UIHeader, UIText, UITextSmMedium, UITooltip } from '@gohighlevel/ghl-ui'
  import { computed, inject } from 'vue'

  interface Props {
    showConnectDomain: boolean
    showHeader: boolean
    user: any
  }

  const props = withDefaults(defineProps<Props>(), {
    showConnectDomain: false,
    showHeader: false,
  })

  const emit = defineEmits<{
    (e: 'onShowTransferInDomain'): void
    (e: 'onPurchaseDomain'): void
    (e: 'onConnectDomain'): void
  }>()

  const { showDomainPurchaseModal } = useEnableDomainPurchase()

  const emitter = inject<any>('emitter')
  const t = useVueI18n()

  const handlePurchaseClick = () => {
    if (showDomainPurchaseModal.value) {
      emitter?.emit('onShowEnableFeatureModal', true)
    } else {
      emit('onPurchaseDomain')
    }
  }

  const handleTransferInClick = () => {
    if (showDomainPurchaseModal.value) {
      emitter?.emit('onShowEnableFeatureModal', true)
    } else {
      emit('onShowTransferInDomain')
    }
  }

  const benefits = [
    {
      icon: CheckIcon,
      translationKey: 'domainTransfer.benefits.hassleFree',
      testId: 'benefit-savings',
      description: 'domainTransfer.benefits.hassleFree',
    },
    {
      icon: CheckIcon,
      translationKey: 'domainTransfer.benefits.allUnderOneRoof',
      testId: 'benefit-time',
      description: 'domainTransfer.benefits.allUnderOneRoof',
    },
    {
      icon: CheckIcon,
      translationKey: 'domainTransfer.benefits.freeSSLAndDDoSProtection',
      testId: 'benefit-security',
      description: 'domainTransfer.benefits.freeSSLAndDDoSProtection',
    },
    {
      icon: CheckIcon,
      translationKey: 'domainTransfer.benefits.seamlessConnection',
      testId: 'benefit-connection',
      description: 'domainTransfer.benefits.seamlessConnection',
    },
    {
      icon: CheckIcon,
      translationKey: 'domainTransfer.benefits.transparentAffordableRenewalFee',
      testId: 'benefit-oneRoof',
      description: 'domainTransfer.benefits.transparentAffordableRenewalFee',
    },
  ]

  const isAgencyUser = computed(() => props.user && props.user.type === 'agency')

  const carouselItems = computed(() => (isAgencyUser.value ? agencyCarouselItems : locationCarouselItems))
</script>

<template>
  <UIHeader v-if="props.showHeader" id="domains" data-testid="domains-header" role="banner" :title="t('domains')">
    <template #title-extra>
      <UITooltip>
        <template #trigger>
          <HelpCircleIcon class="h-4 w-4 ml-2 text-gray-500 cursor-pointer" />
        </template>
        <UITextSmMedium class="text-white font-semibold">
          {{ t('domainHelpTooltip') + ' ' }}
          <span class="text-primary-500">
            <a
              href="https://help.leadconnectorhq.com/support/solutions/articles/155000005357-domains-complete-overview-and-centralized-management-"
              target="_blank"
            >
              {{ t('clickHere') }}
            </a>
          </span>
        </UITextSmMedium>
      </UITooltip>
    </template>
  </UIHeader>
  <!-- Main Content -->
  <UICard data-testid="transfer-benefits-container" aria-labelledby="transfer-benefits-description" class="purchase-transfer-benefits-card">
    <div class="flex gap-8">
      <!-- Left Column -->
      <div class="flex flex-col w-2/5 gap-6">
        <!-- Shopping Cart Icon and Heading -->
        <div class="flex flex-col items-start gap-2">
          <div class="bg-gray-50 rounded-full p-1 flex-shrink-0 h-12 w-12 flex items-center justify-center">
            <div class="bg-gray-100 rounded-full p-2 flex-shrink-0 h-[34px] w-[34px] flex items-center justify-center" aria-hidden="true">
              <ShoppingCart03Icon class="w-6 h-6 text-gray-600" aria-hidden="true" />
            </div>
          </div>

          <UIText
            id="purchase-transfer-benefits-heading"
            size="3xl"
            weight="semibold"
            class="text-gray-900"
            data-testid="purchase-transfer-benefits-heading"
          >
            {{ t('domainTransfer.purchaseOrTransferInDomain') }}
          </UIText>
        </div>

        <!-- Benefits List -->
        <div
          class="flex flex-col"
          data-testid="transfer-benefits-grid"
          role="list"
          :aria-label="t('domainTransfer.benefits.listAriaLabel')"
        >
          <div
            v-for="benefit in benefits"
            :key="benefit.testId"
            class="py-2 flex items-center gap-2 h-10"
            :data-testid="benefit.testId"
            tabindex="0"
            role="listitem"
            :aria-label="
              t('domainTransfer.benefits.itemAriaLabel', {
                benefit: t(benefit.translationKey),
              })
            "
          >
            <div class="bg-green-100 rounded-full flex-shrink-0 h-7 w-7 flex items-center justify-center" aria-hidden="true">
              <CheckIcon class="w-4 h-4 text-green-600" />
            </div>
            <UIText id="benefit-text-{{ benefit.testId }}" size="2xl" weight="regular" class="text-gray-700 truncate">
              {{ t(benefit.translationKey) }}
            </UIText>
          </div>
        </div>

        <!-- Action Buttons -->
        <div class="flex gap-3">
          <UIButton
            id="purchase-domain"
            data-testid="purchase-domain"
            type="primary"
            size="medium"
            class="w-[180px] py-[10px] px-[16px]"
            @click="handlePurchaseClick"
          >
            <ShoppingCart03Icon class="w-5 h-5 mr-2 stroke-white" />
            <UIText id="purchase-domain-text" size="lg" weight="semibold">
              {{ t('purchaseDomain') }}
            </UIText>
          </UIButton>

          <UIButton
            id="transfer-in-domain"
            data-testid="transfer-in-domain"
            type="default"
            size="medium"
            class="w-[191px] py-[10px] px-[16px]"
            @click="handleTransferInClick"
          >
            <LogIn01Icon class="w-5 h-5 mr-2 stroke-gray-700" />
            <UIText id="transfer-in-domain-text" size="lg" weight="semibold">
              {{ t('transferInDomain') }}
            </UIText>
          </UIButton>
        </div>

        <!-- Conditional Divider and Connect Domain -->
        <template v-if="showConnectDomain">
          <div class="border-t border-gray-200 pt-4" data-testid="connect-domain-divider">
            <UIText id="connect-domain-text" size="2xl" weight="regular" class="text-gray-700">
              {{ t('domainTransfer.benefits.connectDomainPrefix') }}
              <UIButton
                id="connect-domain-button"
                data-testid="connect-domain-button"
                :text="true"
                @click="emit('onConnectDomain')"
                :aria-label="t('domainTransfer.benefits.connectDomainButtonAriaLabel')"
              >
                <UIText id="connect-domain-button-text" size="2xl" weight="semibold" class="text-blue-600 text-base">
                  {{ t('connectDomain') }}
                </UIText>
              </UIButton>
            </UIText>
          </div>
        </template>
      </div>

      <!-- Right Column-->
      <div class="flex items-center justify-center w-3/5" data-testid="benefits-content-container">
        <div class="w-[600px] rounded-lg p-[16px] bg-gray-100 relative">
          <UICarousel
            :auto-play="true"
            :loop="true"
            :centered-items="true"
            :show-dots="true"
            :draggable="true"
            :mousewheel="true"
            :interval="3000"
            :dot-placement="'bottom'"
            classNames="domain-benefits-carousel-container"
          >
            <template #customRender>
              <img
                v-for="value in carouselItems"
                :key="value.key"
                :src="value.src"
                :alt="t('domainTransfer.benefits.carouselImageAlt')"
                loading="lazy"
                class="w-full rounded-xl aspect-[568/344]"
              />
            </template>
          </UICarousel>
        </div>
      </div>
    </div>
  </UICard>
</template>

<style>
  .domain-benefits-carousel-container .n-carousel__dot.n-carousel__dot--active {
    background: var(--primary-700) !important;
  }

  .domain-benefits-carousel-container .n-carousel__dot {
    background: var(--gray-300) !important;
  }
</style>
