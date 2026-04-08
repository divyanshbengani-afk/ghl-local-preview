<script setup lang="ts">
import { useVueI18n } from '@/plugin/vue-i18n'
import { CheckIcon } from '@gohighlevel/ghl-icons/24/outline'
import { UITextSmMedium, UITextSmRegular } from '@gohighlevel/ghl-ui'
import connectionIcon from '../../../assets/svg/connection.svg'
import cyberSecurityIcon from '../../../assets/svg/cyber-security.svg'
import networkIcon from '../../../assets/svg/network.svg'
import pricingIcon from '../../../assets/svg/pricing.svg'

const icons = {
  'pricing.svg': pricingIcon,
  'cyber-security.svg': cyberSecurityIcon,
  'network.svg': networkIcon,
  'connection.svg': connectionIcon,
}

defineProps<{
  title: string
  benefits: string[]
  icon: string
}>()

const t = useVueI18n()
</script>

<template>
  <div role="article" data-testid="purchase-domain-feature-card">
    <div class="flex justify-start items-center gap-4">
      <img :src="icons[icon]" :alt="title" class="w-16 h-16" role="img" />
      <div class="space-y-1">
        <UITextSmMedium class="text-gray-700">{{ title }}</UITextSmMedium>
        <div
          class="space-y-1 text-gray-600"
          role="list"
          :aria-label="t('featureCard.benefitsAriaLabel')"
        >
          <div
            v-for="benefit in benefits"
            :key="benefit"
            class="grid grid-cols-12 items-start gap-2"
          >
            <div
              class="col-span-1 mt-0.5 flex items-center justify-center w-4 h-4 bg-primary-100 rounded-full"
              role="presentation"
              aria-hidden="true"
            >
              <CheckIcon class="w-3 h-3 rounded-full text-primary-500" />
            </div>
            <div class="col-span-11">
              <UITextSmRegular>{{ benefit }}</UITextSmRegular>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
