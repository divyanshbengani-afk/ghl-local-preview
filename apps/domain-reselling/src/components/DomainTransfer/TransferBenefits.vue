<script setup lang="ts">
import { useEnableDomainPurchase } from '@/composition/useEnableDomainPurchase'
import { useVueI18n } from '@/plugin/vue-i18n'
import {
  CheckIcon,
  ClockRewindIcon,
  CurrencyDollarCircleIcon,
  Dataflow01Icon,
  LogIn01Icon,
  Settings03Icon,
  ShieldTickIcon,
} from '@gohighlevel/ghl-icons/24/outline'
import {
  UICard,
  UITextLgMedium,
  UITextSmMedium,
  UITooltip,
  UIButton,
} from '@gohighlevel/ghl-ui'
import { inject } from 'vue'
import EasyConnectionSvg from '../../../assets/svg/easy-connection.svg'
import EnhancedSecuritySvg from '../../../assets/svg/enhanced-security.svg'
import ExtraSavingsSvg from '../../../assets/svg/extra-savings.svg'
import NoTimeLostSvg from '../../../assets/svg/no-time-lost.svg'
import UnderOneRoofSvg from '../../../assets/svg/under-one-roof.svg'

const emit = defineEmits<{
  (e: 'onShowTransferInDomain'): void
}>()

const benefits = [
  {
    icon: CurrencyDollarCircleIcon,
    svg: ExtraSavingsSvg,
    translationKey: 'domainTransfer.benefits.extraSavings',
    testId: 'benefit-savings',
    descriptions: [
      'domainTransfer.benefits.extraSavingsDescription1',
      'domainTransfer.benefits.extraSavingsDescription2',
    ],
    iconColor: 'text-violet-600',
    bgColor: 'bg-violet-100',
  },
  {
    icon: ClockRewindIcon,
    svg: NoTimeLostSvg,
    translationKey: 'domainTransfer.benefits.noTimeLost',
    testId: 'benefit-time',
    descriptions: [
      'domainTransfer.benefits.noTimeLostDescription1',
      'domainTransfer.benefits.noTimeLostDescription2',
    ],
    iconColor: 'text-indigo-600',
    bgColor: 'bg-indigo-100',
  },
  {
    icon: ShieldTickIcon,
    svg: EnhancedSecuritySvg,
    translationKey: 'domainTransfer.benefits.enhancedSecurity',
    testId: 'benefit-security',
    descriptions: [
      'domainTransfer.benefits.enhancedSecurityDescription1',
      'domainTransfer.benefits.enhancedSecurityDescription2',
    ],
    iconColor: 'text-fuchsia-600',
    bgColor: 'bg-fuchsia-100',
  },
  {
    icon: Settings03Icon,
    svg: EasyConnectionSvg,
    translationKey: 'purchaseBenefit3',
    hoverHeading: 'domainTransfer.benefits.easyConnectionFullHeading',
    testId: 'benefit-connection',
    descriptions: [
      'domainTransfer.benefits.easyConnectionDescription1',
      'domainTransfer.benefits.easyConnectionDescription2',
    ],
    iconColor: 'text-[#2E90FA]',
    bgColor: 'bg-blue-100',
  },
  {
    icon: Dataflow01Icon,
    svg: UnderOneRoofSvg,
    translationKey: 'purchaseBenefit4',
    testId: 'benefit-oneRoof',
    descriptions: [
      'domainTransfer.benefits.underOneRoofDescription1',
      'domainTransfer.benefits.underOneRoofDescription2',
    ],
    iconColor: 'text-green-600',
    bgColor: 'bg-green-100',
  },
]
const { showDomainPurchaseModal } = useEnableDomainPurchase()

const emitter = inject<any>('emitter')
const t = useVueI18n()

const handleTransferInClick = () => {
  if (showDomainPurchaseModal.value) {
    emitter?.emit('onShowEnableFeatureModal', true)
  } else {
    emit('onShowTransferInDomain')
  }
}
</script>

<template>
  <UICard
    data-testid="transfer-benefits-container"
    aria-labelledby="transfer-benefits-description"
    class="border !border-blue-300 !bg-blue-50"
  >
    <div class="flex gap-8">
      <!-- Left Column -->
      <div class="flex items-center gap-4 w-2/5">
        <!-- Log In Icon -->
        <div
          class="bg-blue-100 rounded-full p-2 flex-shrink-0 flex items-center justify-center"
          aria-hidden="true"
        >
          <LogIn01Icon class="w-8 h-8 text-blue-600 p-1" aria-hidden="true" />
        </div>
        <!-- Heading and Description -->
        <div class="flex flex-col items-start justify-center">
          <UITextLgMedium
            id="purchase-transfer-benefits-heading"
            class="text-gray-900"
            data-testid="purchase-transfer-benefits-heading"
          >
            {{ t('domainTransfer.domainTransferIn') }}
          </UITextLgMedium>
          <UITextSmMedium>
            {{ t('domainTransfer.benefits.description') }}
          </UITextSmMedium>
          <UIButton
            id="transfer-now-button"
            data-testid="transfer-now-button"
            :text="true"
            @click="handleTransferInClick"
            :aria-label="t('domainTransfer.benefits.transferNowAriaLabel')"
            class="mt-2"
          >
            <UITextSmMedium class="text-blue-600 font-bold cursor-pointer">
              {{ t('domainTransfer.transferNow') }}
            </UITextSmMedium>
          </UIButton>
        </div>
      </div>

      <!-- Right Column -->
      <div
        class="flex items-center justify-center w-3/5"
        data-testid="benefits-content-container"
      >
        <!-- Benefits List -->
        <div
          class="grid grid-cols-3 gap-2"
          data-testid="transfer-benefits-grid"
          role="list"
          :aria-label="t('domainTransfer.benefits.listAriaLabel')"
        >
          <UITooltip
            v-for="benefit in benefits"
            :key="benefit.testId"
            trigger="hover"
            class="benefit-tooltip"
            :keyboard-accessible="true"
          >
            <template #trigger>
              <div
                class="bg-white rounded-[12px] py-2 px-3 flex items-center gap-1.5 cursor-pointer box-border w-[196px] h-12"
                :data-testid="benefit.testId"
                tabindex="0"
                role="listitem"
                :aria-label="
                  t('domainTransfer.benefits.itemAriaLabel', {
                    benefit: t(benefit.translationKey),
                  })
                "
              >
                <div
                  class="rounded-full p-[7px] flex-shrink-0 h-7 w-7 flex items-center justify-center"
                  :class="[benefit.bgColor]"
                  aria-hidden="true"
                >
                  <component
                    :is="benefit.icon"
                    class="w-4 h-4"
                    :class="[
                      benefit.icon === Dataflow01Icon
                        ? 'transform rotate-90'
                        : '',
                      benefit.iconColor,
                    ]"
                    aria-hidden="true"
                  />
                </div>
                <UITextSmMedium class="text-gray-700">
                  {{ t(benefit.translationKey) }}
                </UITextSmMedium>
              </div>
            </template>

            <!-- Tooltip Content -->
            <div class="w-[332px] flex flex-col gap-2 items-start p-1">
              <div
                class="flex items-center justify-center w-full bg-gray-50 h-[136px] rounded-lg py-2"
                aria-hidden="true"
              >
                <img
                  :src="benefit.svg"
                  class="w-[120px] h-[120px]"
                  :alt="t(benefit.translationKey)"
                  aria-hidden="true"
                />
              </div>
              <div class="flex flex-col gap-1">
                <UITextSmMedium class="text-gray-700 mb-1">
                  {{ t(benefit.hoverHeading || benefit.translationKey) }}
                </UITextSmMedium>
                <!-- For loop to go over descriptions -->
                <div
                  v-for="description in benefit.descriptions"
                  :key="description"
                  class="flex gap-2 items-center"
                >
                  <div
                    class="bg-green-100 rounded-full flex-shrink-0 h-7 w-7 flex items-center justify-center"
                    aria-hidden="true"
                  >
                    <CheckIcon class="w-5 h-5 text-green-600" />
                  </div>
                  <UITextXsRegular class="text-gray-500 leading-normal">
                    {{ t(description) }}
                  </UITextXsRegular>
                </div>
              </div>
            </div>
          </UITooltip>
        </div>
      </div>
    </div>
  </UICard>
</template>

<style scoped>
/* Use :global within scoped styles to target elements outside component boundary */
:global(
    .n-popover.n-popover-shared.n-tooltip.n-popover-shared--show-arrow.benefit-tooltip
  ) {
  --n-color: #ffffff !important;
}
</style>
