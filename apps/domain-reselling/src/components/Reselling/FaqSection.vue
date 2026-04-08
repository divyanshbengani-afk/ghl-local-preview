<script setup lang="ts">
import { useVueI18n } from '@/plugin/vue-i18n'
import {
  ChevronRightIcon,
  ChevronUpIcon,
} from '@gohighlevel/ghl-icons/24/outline'
import {
  UICard,
  UITextMdMedium,
  UITextSmMedium,
  UITextSmRegular,
} from '@gohighlevel/ghl-ui'
import { inject, ref } from 'vue'

interface FAQ {
  question: string
  answer: string
  id: string
}

defineProps<{
  faqs: FAQ[]
}>()

const openFaqId = ref<string | null>(null)

const store = inject<any>('store')
const t = useVueI18n()
const user = store?.state?.user?.user

const toggleFaq = (event: Event, faqId: string) => {
  // Prevent the default toggle behavior
  event.preventDefault()
  openFaqId.value = openFaqId.value === faqId ? null : faqId
}
</script>

<template>
  <div data-testid="purchase-domain-faqs">
    <div class="flex mb-[20px] mt-10 justify-center">
      <UITextMdMedium class="text-gray-900">
        {{ t('purchaseDomainSection.frequentlyAskedQuestions') }}
        {{
          user && user.type === 'agency'
            ? '(' + t('purchaseDomainSection.forAgency') + ')'
            : ''
        }}
      </UITextMdMedium>
    </div>
    <UICard class="domains-faq-card">
      <details
        v-for="faq in faqs"
        :key="faq.id"
        class="p-3 bg-white shadow group"
        :open="openFaqId === faq.id"
      >
        <summary
          class="font-medium cursor-pointer flex items-center gap-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 rounded-md"
          role="button"
          aria-expanded="false"
          @click="e => toggleFaq(e, faq.id)"
        >
          <ChevronRightIcon
            class="w-5 h-5 group-open:hidden"
            aria-hidden="true"
          />
          <ChevronUpIcon
            class="w-5 h-5 hidden group-open:block"
            aria-hidden="true"
          />
          <UITextSmMedium class="text-gray-900">{{
            faq.question
          }}</UITextSmMedium>
        </summary>
        <UITextSmRegular
          v-if="faq.answer"
          class="mt-2 pl-7 text-gray-600"
          role="region"
        >
          {{ faq.answer }}
        </UITextSmRegular>
      </details>
    </UICard>
  </div>
</template>

<style scoped>
/* Use :global within scoped styles to target elements outside component boundary */
:global(.domains-faq-card .hl-card-content) {
  padding: 0px !important;
}
</style>
