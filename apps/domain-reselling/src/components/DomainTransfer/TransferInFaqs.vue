<script setup lang="ts">
  import { useVueI18n } from '@/plugin/vue-i18n'
  import { ChevronRightIcon } from '@gohighlevel/ghl-icons/24/outline'
  import { UITextLgMedium, UITextSmMedium, UITextSmRegular } from '@gohighlevel/ghl-ui'
  import { ref } from 'vue'

  interface FaqAnswerSection {
    type: string
    numeral: string
    textKey: string
    boldTextKey?: string
    bullets?: string[]
    numberedList?: string[]
  }

  interface Faq {
    id: string
    questionKey: string
    answerSections: FaqAnswerSection[]
  }

  const t = useVueI18n()

  const ROMAN_NUMERALS = ['i', 'ii', 'iii', 'iv', 'v', 'vi', 'vii', 'viii', 'ix', 'x']

  const faqs: Faq[] = [
    {
      id: 'faq-1',
      questionKey: 'domainTransfer.transferInTabs.faqWhatIsTransferQuestion',
      answerSections: [
        {
          type: 'numeric',
          numeral: '1',
          textKey: 'domainTransfer.transferInTabs.faqWhatIsTransferAnswer1',
          boldTextKey: 'domainTransfer.transferInTabs.faqWhatIsTransferAnswer1Bold',
        },
        {
          type: 'numeric',
          numeral: '2',
          textKey: 'domainTransfer.transferInTabs.faqWhatIsTransferAnswer2',
          boldTextKey: 'domainTransfer.transferInTabs.faqWhatIsTransferAnswer2Bold',
        },
      ],
    },
    {
      id: 'faq-2',
      questionKey: 'domainTransfer.transferInTabs.faqDowntimeQuestion',
      answerSections: [
        {
          type: 'numeric',
          numeral: '1',
          textKey: 'domainTransfer.transferInTabs.faqDowntimeAnswer',
          boldTextKey: 'domainTransfer.transferInTabs.faqDowntimeAnswerBold',
        },
      ],
    },
    {
      id: 'faq-3',
      questionKey: 'domainTransfer.transferInTabs.faqTransferFeeQuestion',
      answerSections: [
        {
          type: 'numeric',
          numeral: '1',
          textKey: 'domainTransfer.transferInTabs.faqTransferFeeAnswerIntro',
          boldTextKey: 'domainTransfer.transferInTabs.faqTransferFeeAnswerIntroBold',
          bullets: [
            'domainTransfer.transferInTabs.faqTransferFeeBullet1',
            'domainTransfer.transferInTabs.faqTransferFeeBullet2',
            'domainTransfer.transferInTabs.faqTransferFeeBullet3',
          ],
        },
      ],
    },
    {
      id: 'faq-4',
      questionKey: 'domainTransfer.transferInTabs.faqHowLongQuestion',
      answerSections: [
        {
          type: 'numeric',
          numeral: '1',
          textKey: 'domainTransfer.transferInTabs.faqHowLongAnswerIntro',
          boldTextKey: 'domainTransfer.transferInTabs.faqHowLongAnswerIntroBold',
          numberedList: [
            'domainTransfer.transferInTabs.faqHowLongOption1',
            'domainTransfer.transferInTabs.faqHowLongOption2',
            'domainTransfer.transferInTabs.faqHowLongOption3',
          ],
        },
      ],
    },
  ]

  const expandedFaq = ref<string | null>('faq-1')

  const toggleFaq = (faqId: string) => {
    expandedFaq.value = expandedFaq.value === faqId ? null : faqId
  }
</script>

<template>
  <div data-testid="faqs-content">
    <UITextLgMedium class="text-gray-900 mb-4">
      {{ t('domainTransfer.transferInTabs.frequentlyAskedQuestions') }}
    </UITextLgMedium>

    <div class="flex flex-col" role="list" :aria-label="t('domainTransfer.transferInTabs.faqListAriaLabel')">
      <div
        v-for="(faq, index) in faqs"
        :key="faq.id"
        class="border border-gray-100 px-[16px]"
        :class="{ 'rounded-t-lg': index === 0, 'rounded-b-lg': index === faqs.length - 1 }"
        data-testid="faq-item"
        role="listitem"
      >
        <button
          class="w-full flex items-center justify-between py-4 text-left"
          @click="toggleFaq(faq.id)"
          :aria-expanded="expandedFaq === faq.id"
          :aria-controls="`faq-answer-${faq.id}`"
        >
          <UITextSmMedium class="text-gray-900 pr-4">
            {{ t(faq.questionKey) }}
          </UITextSmMedium>
          <ChevronRightIcon
            class="w-5 h-5 text-gray-400 flex-shrink-0 transition-transform duration-200"
            :class="{ '-rotate-90': expandedFaq === faq.id }"
          />
        </button>
        <div v-if="expandedFaq === faq.id" :id="`faq-answer-${faq.id}`" class="pb-4" data-testid="faq-answer">
          <div v-for="(section, sectionIndex) in faq.answerSections" :key="sectionIndex" class="flex gap-2 mb-3 last:mb-0">
            <!-- Roman numeral -->
            <UITextSmRegular class="text-gray-500 flex-shrink-0 w-4">{{ section.numeral }}.</UITextSmRegular>

            <div class="flex flex-col gap-2">
              <!-- Main text with bold support -->
              <i18n-t :keypath="`domainResellingApp.${section.textKey}`" tag="span" class="text-gray-500 text-sm font-normal">
                <template #boldText>
                  <b class="font-semibold text-gray-700">{{ t(section.boldTextKey || '') }}</b>
                </template>
              </i18n-t>

              <!-- Roman numeral list for bullets -->
              <ol v-if="section.bullets" class="flex flex-col gap-1.5 ml-2">
                <li v-for="(bullet, bulletIndex) in section.bullets" :key="bulletIndex" class="flex items-start gap-2">
                  <UITextSmRegular class="text-gray-500 flex-shrink-0">{{ ROMAN_NUMERALS[bulletIndex] }}.</UITextSmRegular>
                  <UITextSmRegular class="text-gray-500">
                    {{ t(bullet) }}
                  </UITextSmRegular>
                </li>
              </ol>

              <!-- Roman numeral list -->
              <ol v-if="section.numberedList" class="flex flex-col gap-1.5 ml-2">
                <li v-for="(item, itemIndex) in section.numberedList" :key="itemIndex" class="flex items-start gap-2">
                  <UITextSmRegular class="text-gray-500 flex-shrink-0">{{ ROMAN_NUMERALS[itemIndex] }}.</UITextSmRegular>
                  <UITextSmRegular class="text-gray-500">
                    {{ t(item) }}
                  </UITextSmRegular>
                </li>
              </ol>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
