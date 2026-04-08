<script lang="ts" setup>
import { useFunnelPagesHelper } from '@/composition/useFunnelPagesHelper'
import { useWebsitePageHelper } from '@/composition/useWebsitePageHelper'
import { getOptimizedThumbnailUrl } from '@/helper/const'
import { useVueI18n } from '@/plugin/vue-i18n'
import { Funnel, Step } from '@/service/FunnelService'
import {
  ChevronDownIcon,
  DotsVerticalIcon,
  LinkExternal02Icon,
} from '@gohighlevel/ghl-icons/24/outline'
import {
  UIButton,
  UIButtonGroup,
  UIDropdown,
  UISpin,
  UITooltip,
} from '@gohighlevel/ghl-ui'
import { onMounted, ref, watch } from 'vue'
import ImportFunnelStepModal from './ImportFunnelStepModal.vue'
const t = useVueI18n()

const props = defineProps<{
  step: Step
  funnel: Funnel
  cloningWebPage: boolean
  orderFormVersion: number
  funnelIsWebsite: boolean
}>()

const {
  funnelPage,
  screenshotLoaded,
  showImportModal,
  importingWebPage,
  websiteCardOptions,
  options,
  isStoreOrWebinarPage,
  fetchFirstFunnelPage,
  fetchFunnelPage,
  _importStepOrPage,
  onSelect,
} = useWebsitePageHelper(props)

const { getFunnelDomain, getPreviewUrl } = useFunnelPagesHelper()

const funnelDomain = ref()
const cardRef = ref<HTMLElement | null>(null)

onMounted(() => {
  const observer = new IntersectionObserver(
    entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          fetchFirstFunnelPage()
          observer.disconnect()
        }
      })
    },
    { threshold: 0.8 }
  )

  if (cardRef.value) {
    observer.observe(cardRef.value)
  }
})

const openPreview = async () => {
  if (!funnelDomain.value) {
    funnelDomain.value = await getFunnelDomain(props.funnel.domainId)
  }
  const previewUrl = getPreviewUrl(
    { url: props.step.url, _id: funnelPage.value._id },
    funnelDomain.value
  )
  window.open(previewUrl)
}

watch(
  () => props.step.pages,
  async (newValue, oldValue) => {
    try {
      if (newValue && newValue.length && newValue.length !== oldValue.length) {
        const firstPage = newValue[0]
        await fetchFunnelPage(firstPage)
        importingWebPage.value = false
      }
    } catch (error) {
      console.error('error while getting step pages --> ', error)
    }
  }
)
</script>
<template>
  <div class="bg-white relative flex flex-col mb-4" ref="cardRef">
    <div class="p-3 flex justify-between" id="website-header">
      <h6 class="truncate">
        {{ cloningWebPage ? t('common.cloning') : step.name }}
      </h6>
      <UIDropdown
        id="website-options"
        :options="websiteCardOptions"
        class="outline-none"
        @select="val => onSelect(val, funnelPage, step)"
      >
        <DotsVerticalIcon class="ml-3 h-4 w-4 cursor-pointer" />
      </UIDropdown>
    </div>
    <div class="flex-auto px-2 pb-2">
      <div
        class="flex text-center justify-center rounded-sm h-36"
        :class="{
          'cursor-pointer': funnelPage?.previewSnapshot && screenshotLoaded,
        }"
        @click="
          funnelPage?.previewSnapshot && screenshotLoaded
            ? onSelect('edit', funnelPage, step)
            : ''
        "
      >
        <img
          v-if="funnelPage?.previewSnapshot"
          loading="lazy"
          @load="screenshotLoaded = true"
          :src="getOptimizedThumbnailUrl(funnelPage?.previewSnapshot)"
          alt=""
          :class="[
            'rounded h-full object-cover',
            screenshotLoaded === false ? 'w-0' : 'w-full',
          ]"
        />
        <div
          v-if="funnelPage?._id && !funnelPage?.previewSnapshot"
          class="w-100"
        >
          <div v-if="importingWebPage" class="flex justify-center">
            <UISpin />
          </div>
          <div
            v-else-if="!isStoreOrWebinarPage"
            class="h-full flex flex-col justify-center"
          >
            <UIButton
              type="primary"
              class="w-full"
              @click="showImportModal = true"
              id="pg-funnel-pages__btn-funnel-control-page-import"
              >{{ t('common.useExisting') }}</UIButton
            >
            <UIButton
              id="create-from-blank"
              type="default"
              class="mt-3 w-full"
              :aria-label="t('common.createFromBlank')"
              @click="onSelect('edit', funnelPage, step)"
              >{{ t('common.createFromBlank') }}</UIButton
            >
          </div>
        </div>
        <div
          v-if="funnelPage?.previewSnapshot && !screenshotLoaded"
          class="flex justify-center"
        >
          <UISpin />
        </div>
      </div>
      <div class="flex justify-between mt-3">
        <UIButtonGroup>
          <UIButton
            id="c-edit-page"
            class="px-3"
            type="primary"
            @click="onSelect('edit', funnelPage, step)"
            >{{ t('common.edit') }}</UIButton
          >
          <UIDropdown
            id="c-edit-page-dropdown"
            :options="options"
            @select="val => onSelect(val, funnelPage, step)"
          >
            <UIButton class="px-2" id="c-edit-page-dropdown-icon" type="primary"
              ><ChevronDownIcon class="h-4 w-4"
            /></UIButton>
          </UIDropdown>
        </UIButtonGroup>
        <UITooltip>
          <template #trigger>
            <UIButton id="preview-link" @click="openPreview"
              ><LinkExternal02Icon class="h-4 w-4"
            /></UIButton>
          </template>
          {{ t('common.previewLink') }}
        </UITooltip>
      </div>
    </div>
  </div>

  <ImportFunnelStepModal
    v-if="showImportModal"
    :show="showImportModal"
    :funnelIsWebsite="funnelIsWebsite"
    :stepId="step.id"
    :loading="importingWebPage"
    @closeImportFunnelStepModal="showImportModal = false"
    @importStepOrPage="_importStepOrPage"
  />
</template>
<style>
#website-header svg:focus {
  outline: none;
}
@media (min-width: 992px) {
  #website-card {
    flex: 0 0 25%;
    max-width: 25%;
  }
}
</style>
