<script setup lang="ts">
  import { useVueI18n } from '@/plugin/vue-i18n'
  import { CheckIcon, LogIn01Icon, PlayIcon } from '@gohighlevel/ghl-icons/24/outline'
  import { UIButton, UICard, UITab, UITabs, UITextLgMedium, UITextMdMedium, UITextSmMedium, UITextSmRegular } from '@gohighlevel/ghl-ui'
  import { nextTick, ref } from 'vue'
  import {
    HASSLE_FREE_POINTS,
    HOW_IT_WORKS_STEPS,
    TRANSFER_IN_HELP_ARTICLE_URL,
    TRANSFER_IN_TAB_ID,
    TRANSFER_IN_TABS,
    TRANSFER_IN_VIDEO_URL,
    WHY_TRANSFER_BENEFITS,
  } from '../../helper/const'
  import TransferInFaqs from './TransferInFaqs.vue'

  const t = useVueI18n()
  const activeTab = ref(TRANSFER_IN_TAB_ID.WHY_TRANSFER)
  const isVideoPlaying = ref(false)
  const videoRef = ref<HTMLVideoElement | null>(null)

  const playVideo = () => {
    isVideoPlaying.value = true
    nextTick(() => {
      videoRef.value?.play()
    })
  }

  const onTabClick = (value: TRANSFER_IN_TAB_ID) => {
    activeTab.value = value
  }

  const handleNeedHelp = () => {
    window.open(TRANSFER_IN_HELP_ARTICLE_URL, '_blank')
  }
</script>

<template>
  <div class="flex gap-6 mt-6" data-testid="transfer-in-benefits-tabs-container">
    <!-- Left Section -->
    <div class="flex-1 flex flex-col gap-4">
      <!-- Tab Navigation -->
      <div class="!p-0 flex flex-col gap-4" data-testid="transfer-in-tabs-card">
        <UITabs
          type="segment"
          :value="activeTab"
          :animated="true"
          @update:value="onTabClick"
          className="rounded-md"
          id="transfer-in-tabs"
          data-testid="transfer-in-tabs"
          :aria-label="t('domainTransfer.transferInTabs.tabsAriaLabel')"
        >
          <UITab :name="tab.id" v-for="tab in TRANSFER_IN_TABS" :key="tab.id">
            <UITextSmMedium>{{ t(tab.labelTranslationKey) }}</UITextSmMedium>
          </UITab>
        </UITabs>

        <!-- Tab Content -->
        <div class="bg-white p-6 shadow-custom rounded-xl border border-gray-200">
          <!-- Why Transfer-In Tab Content -->
          <div v-if="activeTab === TRANSFER_IN_TAB_ID.WHY_TRANSFER" data-testid="why-transfer-content">
            <UITextMdMedium class="text-gray-900 font-semibold mb-4">
              {{ t('domainTransfer.transferInTabs.whyTransferYourDomain') }}
            </UITextMdMedium>

            <div class="flex flex-col gap-3" role="list" :aria-label="t('domainTransfer.transferInTabs.benefitsListAriaLabel')">
              <div
                v-for="benefit in WHY_TRANSFER_BENEFITS"
                :key="benefit.titleKey"
                class="flex items-start gap-3 p-3 rounded-lg border border-gray-200"
                data-testid="why-transfer-benefit"
                role="listitem"
              >
                <div class="rounded-full p-2.5 flex-shrink-0" :class="benefit.bgColor">
                  <component :is="benefit.icon" class="w-5 h-5" :class="benefit.iconColor" />
                </div>
                <div class="flex flex-col">
                  <UITextSmMedium class="text-gray-900 !font-semibold">
                    {{ t(benefit.titleKey) }}
                  </UITextSmMedium>
                  <UITextSmRegular class="text-gray-500">
                    {{ t(benefit.descriptionKey) }}
                  </UITextSmRegular>
                </div>
              </div>
            </div>
          </div>

          <!-- How It Works Tab Content -->
          <div v-if="activeTab === TRANSFER_IN_TAB_ID.HOW_IT_WORKS" data-testid="how-it-works-content">
            <UITextLgMedium class="text-gray-900 mb-4">
              {{ t('domainTransfer.transferInTabs.howDomainTransferWorks') }}
            </UITextLgMedium>

            <!-- Video Section -->
            <div class="bg-gray-900 rounded-xl mb-6 overflow-hidden h-[308px]" data-testid="transfer-video-container">
              <!-- Thumbnail/Play Button (shown when not playing) -->
              <div
                v-if="!isVideoPlaying"
                class="w-full h-[308px] flex items-center justify-center cursor-pointer"
                data-testid="transfer-video-placeholder"
                role="button"
                tabindex="0"
                :aria-label="t('domainTransfer.transferInTabs.watchVideoAriaLabel')"
                @click="playVideo"
                @keydown.enter="playVideo"
                @keydown.space.prevent="playVideo"
              >
                <div class="flex items-center gap-2 px-4 py-2 bg-gray-800/80 rounded-lg hover:bg-gray-700/80 transition-colors">
                  <PlayIcon class="w-5 h-5 text-white" />
                  <UITextSmMedium class="text-white">
                    {{ t('domainTransfer.transferInTabs.watchTransferProcess') }}
                  </UITextSmMedium>
                </div>
              </div>

              <!-- Video Player (shown when playing) -->
              <video
                v-else
                ref="videoRef"
                class="w-full h-[308px] object-cover"
                controls
                preload="metadata"
                :src="TRANSFER_IN_VIDEO_URL"
                data-testid="transfer-video-player"
              >
                <track kind="captions" />
              </video>
            </div>

            <!-- Steps -->
            <div class="flex flex-col gap-3" role="list" :aria-label="t('domainTransfer.transferInTabs.stepsListAriaLabel')">
              <div
                v-for="step in HOW_IT_WORKS_STEPS"
                :key="step.step"
                class="flex items-center gap-3 p-3 rounded-lg border border-gray-200"
                data-testid="how-it-works-step"
                role="listitem"
              >
                <div class="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center flex-shrink-0">
                  <UITextSmMedium class="text-gray-500">
                    {{ step.step }}
                  </UITextSmMedium>
                </div>
                <div class="flex flex-col">
                  <UITextSmMedium class="text-gray-700 !font-semibold">
                    {{ t(step.titleKey) }}
                  </UITextSmMedium>
                  <UITextSmRegular class="text-gray-600">
                    {{ t(step.descriptionKey) }}
                  </UITextSmRegular>
                </div>
              </div>
            </div>
          </div>

          <!-- FAQs Tab Content -->
          <TransferInFaqs v-if="activeTab === TRANSFER_IN_TAB_ID.FAQS" />
        </div>
      </div>
    </div>

    <!-- Right Section -->
    <div class="w-[364px] flex flex-col gap-4 flex-shrink-0">
      <!-- Transfer-In Hassle Free Card -->
      <UICard class="shadow-custom" data-testid="hassle-free-card">
        <div class="flex items-center gap-2 mb-4">
          <LogIn01Icon class="w-5 h-5 text-gray-700" />
          <UITextMdMedium class="text-gray-900">
            {{ t('domainTransfer.transferInTabs.transferInHassleFree') }}
          </UITextMdMedium>
        </div>

        <div class="flex flex-col gap-3" role="list" :aria-label="t('domainTransfer.transferInTabs.hassleFreeListAriaLabel')">
          <div v-for="point in HASSLE_FREE_POINTS" :key="point" class="flex items-center gap-2" role="listitem">
            <div class="w-6 h-6 bg-success-100 rounded-full flex items-center justify-center">
              <CheckIcon class="w-3 h-3 stroke-success-600" />
            </div>

            <UITextSmRegular class="text-gray-600">
              {{ t(point) }}
            </UITextSmRegular>
          </div>
        </div>
      </UICard>

      <!-- Need Help Card -->
      <UICard class="shadow-custom" data-testid="need-help-card">
        <UITextMdMedium class="text-gray-900 mb-3">
          {{ t('domainTransfer.transferInTabs.needHelp') }}
        </UITextMdMedium>

        <UIButton
          id="transfer-in-help-article-btn"
          type="default"
          class="w-full"
          @click="handleNeedHelp"
          data-testid="transfer-in-help-article-button"
          :aria-label="t('domainTransfer.transferInTabs.helpArticleAriaLabel')"
        >
          <UITextSmMedium class="text-gray-700">
            {{ t('domainTransfer.transferInTabs.transferInHelpArticle') }}
          </UITextSmMedium>
        </UIButton>
      </UICard>
    </div>
  </div>
</template>

<style scoped>
  .shadow-custom {
    box-shadow: 0 1px 2px 0 rgba(16, 24, 40, 0.05);
  }
</style>
