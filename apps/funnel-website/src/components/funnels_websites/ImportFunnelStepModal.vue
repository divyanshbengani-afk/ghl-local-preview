<script lang="ts" setup>
import { getOptimizedThumbnailUrl } from '@/helper/const'
import { useVueI18n } from '@/plugin/vue-i18n'
import { FunnelServices } from '@/service/FunnelService'
import { Image03Icon, InfoCircleIcon } from '@gohighlevel/ghl-icons/24/outline'
import {
  UIFormItem,
  UIModal,
  UIModalContent,
  UIModalFooter,
  UIModalHeader,
  UIRadio,
  UISelect,
  UISpin,
  UITag,
} from '@gohighlevel/ghl-ui'

import { FUNNEL_TYPE, FunnelStep } from '@/types'
import { unwrapValue } from '@platform-ui/vue-compat-utils'
import { computed, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
const props = defineProps<{
  show: boolean
  funnelIsWebsite: boolean
  stepId: string
  loading: boolean
}>()
const emit = defineEmits<{
  (
    e: 'importStepOrPage',
    payload: {
      funnelIdToImport: string
      stepIdToImport: string
      pageIndexToImport: number
    }
  ): void
  (e: 'closeImportFunnelStepModal')
}>()
const t = useVueI18n()
const router = useRouter()
const locationId = ref(unwrapValue(router?.currentRoute)?.params?.location_id)
const importType = ref(props.funnelIsWebsite ? 'Website' : 'Funnel')
const pageType = ref('Control')
const funnels = ref([])
const websites = ref([])
const webinars = ref([])
const funnelSteps = ref<FunnelStep>({})
const websiteSteps = ref<FunnelStep>({})
const webinarSteps = ref<FunnelStep>({})
const fetchingFunnels = ref(false),
  errorInFetchingFunnels = ref(false)
const selectedFunnel = ref<{ value: string; label: string }>({
  value: '',
  label: '',
})
const selectedFunnelStep = ref<{
  value: string
  label: string
  pages: Array<string>
}>({ value: '', label: '', pages: [] })
const snapShotPreview = ref('')
const snapShotLoaded = ref(false)
const pageDataDownloadUrl = ref('')

const importTypeLabel = computed(() => {
  if (importType.value === 'Funnel') {
    return t('common.funnel')
  }
  if (importType.value === 'Website') {
    return t('common.website')
  }
  return t('common.webinar')
})

const funnelStepOptions = computed((): [] => {
  if (selectedFunnel.value && selectedFunnel.value?.value) {
    if (importType.value == 'Funnel') {
      return funnelSteps.value[selectedFunnel.value?.value].map(step => {
        return step
      })
    } else if (importType.value == 'Website') {
      const updatedOptions = websiteSteps.value[
        selectedFunnel.value?.value
      ].filter(step => step?.value != props.stepId && step?.type !== 'store')
      return updatedOptions
    } else {
      const webinarOptions = webinarSteps.value[
        selectedFunnel.value?.value
      ].filter(step => step?.value != props.stepId && step?.type !== 'store')
      return webinarOptions
    }
  } else {
    return []
  }
})
onMounted(() => {
  fetchFunnels(locationId.value)
})
const importStepOrPage = () => {
  if (selectedFunnel.value?.value && selectedFunnelStep.value?.value) {
    emit('importStepOrPage', {
      funnelIdToImport: selectedFunnel.value.value,
      stepIdToImport: selectedFunnelStep.value?.value,
      pageIndexToImport: pageType.value == 'Control' ? 0 : 1,
    })
  }
}
const fetchFunnels = async (locationId: string) => {
  funnels.value = []
  websites.value = []
  webinars.value = []
  fetchingFunnels.value = true
  errorInFetchingFunnels.value = false
  try {
    const fetchFunnelData = await FunnelServices.fetchFunnels({
      locationId,
    })
    const allFunnels = fetchFunnelData.data.funnels

    allFunnels.forEach(funnel => {
      if (funnel.type === FUNNEL_TYPE.WEBSITE) {
        websites.value.push({ label: funnel.name, value: funnel._id })
        websiteSteps.value[funnel._id] = funnel.steps.map(step => {
          return {
            label: step.name,
            value: step.id,
            pages: step.pages,
            type: step.type,
          }
        })
      } else if (funnel.type === FUNNEL_TYPE.WEBINAR) {
        webinars.value.push({ label: funnel.name, value: funnel._id })
        webinarSteps.value[funnel._id] = funnel.steps.map(step => {
          return {
            label: step.name,
            value: step.id,
            pages: step.pages,
            type: step.type,
          }
        })
      } else {
        funnels.value.push({ label: funnel.name, value: funnel._id })
        funnelSteps.value[funnel._id] = funnel.steps.map(step => {
          return { label: step.name, value: step.id, pages: step.pages }
        })
      }
    })
  } catch (error) {
    console.error('Error while fetching funnels', error)
    errorInFetchingFunnels.value = true
    fetchingFunnels.value = false
  }
}

const getStepsList = computed(() => {
  if (importType.value === 'Funnel') {
    return funnels.value
  } else if (importType.value === 'Website') {
    return websites.value
  } else {
    return webinars.value
  }
})

const updateSnapshotPreview = async (pageId: string) => {
  const { data: funnelPageDetails } = await FunnelServices.getFunnelPageById(
    pageId
  )
  snapShotPreview.value = getOptimizedThumbnailUrl(
    funnelPageDetails.previewSnapshot
  )
  pageDataDownloadUrl.value = funnelPageDetails.pageDataDownloadUrl
}
const resetData = () => {
  snapShotLoaded.value = false
  snapShotPreview.value = ''
  selectedFunnelStep.value = { value: '', label: '', pages: [] }
  pageDataDownloadUrl.value = ''
}
const onChangeImportType = e => {
  if (importType.value !== e.target.value)
    selectedFunnel.value = { value: '', label: '' }
  importType.value = e.target.value
}
const onChangePageType = e => {
  pageType.value = e.target.value
}
const closeImportStepModal = () => {
  selectedFunnel.value = { value: '', label: '' }
  emit('closeImportFunnelStepModal')
}
watch(
  () => selectedFunnel.value.value,
  () => {
    resetData()
  }
)
watch(
  () => selectedFunnelStep.value.value,
  newValue => {
    snapShotLoaded.value = false
    snapShotPreview.value = ''

    const pageIndexToUse = pageType.value == 'Control' ? 0 : 1
    const step = funnelStepOptions.value.filter(
      step => step.value === newValue
    )[0]
    selectedFunnelStep.value.pages = step?.pages
    if (step?.pages && step?.pages[pageIndexToUse]) {
      updateSnapshotPreview(step?.pages[pageIndexToUse])
    }
  }
)
watch(
  () => pageType.value,
  newValue => {
    snapShotLoaded.value = false
    snapShotPreview.value = ''

    const pageIndexToUse = newValue == 'Control' ? 0 : 1
    if (
      selectedFunnelStep.value?.pages &&
      selectedFunnelStep.value?.pages[pageIndexToUse]
    ) {
      updateSnapshotPreview(selectedFunnelStep.value?.pages[pageIndexToUse])
    }
  }
)

watch(
  () => props.show,
  close => {
    if (close) {
      selectedFunnel.value = { value: '', label: '' }
      selectedFunnelStep.value = { value: '', label: '', pages: [] }
    }
  }
)
</script>
<template>
  <UIModal :show="show" :width="600" id="delete-funnel-product-modal">
    <template #header>
      <UIModalHeader
        id="delete-funnel-header"
        type="primary"
        :title="t('common.importFunnelOrWebsite')"
        @close="emit('closeImportFunnelStepModal')"
      >
      </UIModalHeader>
    </template>
    <UIModalContent class="pt-0">
      <UITag
        type="warning"
        size="medium"
        class="w-full h-12 whitespace-pre-line"
      >
        <template #icon> <InfoCircleIcon class="h-4 w-4" /> </template>
        {{ t('common.importModalWarningText') }}
      </UITag>
      <div class="flex w-full">
        <div class="mt-3 w-1/2">
          <div class="flex mb-3">
            <UIRadio
              id="funnel-type"
              :checked="importType === 'Funnel'"
              value="Funnel"
              name="funnel"
              @change="onChangeImportType"
            >
              {{ t('common.funnel') }}
            </UIRadio>
            <UIRadio
              id="website-type"
              :checked="importType === 'Website'"
              value="Website"
              name="website"
              @change="onChangeImportType"
            >
              {{ t('common.website') }}
            </UIRadio>
            <UIRadio
              id="website-type"
              :checked="importType === 'Webinar'"
              value="Webinar"
              name="webinar"
              @change="onChangeImportType"
            >
              {{ t('common.webinar') }}
            </UIRadio>
          </div>
          <UIFormItem :label="importTypeLabel">
            <UISelect
              id="funnels"
              filterable
              v-model:value="selectedFunnel.value"
              :options="getStepsList"
              :size="'medium'"
            />
          </UIFormItem>
          <UIFormItem
            :label="`${
              importType === 'Funnel'
                ? t('funnel.funnelStep')
                : importType === 'Website'
                ? t('website.websitePage')
                : t('webinar.webinarPage')
            }`"
            path="selectedProduct"
          >
            <UISelect
              id="funnel-step"
              filterable
              v-model:value="selectedFunnelStep.value"
              :options="funnelStepOptions"
              :size="'medium'"
            />
          </UIFormItem>
          <div
            v-if="
              importType === 'Funnel' &&
              selectedFunnelStep?.pages &&
              selectedFunnelStep?.pages.length > 1
            "
            class="flex"
          >
            <UIRadio
              id="control"
              :checked="pageType === 'Control'"
              value="Control"
              name="control"
              @change="onChangePageType"
            >
              {{ t('common.control') }}
            </UIRadio>
            <UIRadio
              id="variation"
              :checked="pageType === 'Variation'"
              value="Variation"
              name="control"
              @change="onChangePageType"
            >
              {{ t('common.variation') }}
            </UIRadio>
          </div>
        </div>
        <div
          class="flex items-center justify-center my-4 mx-0 border w-2/4 ml-3 rounded"
        >
          <img
            v-if="snapShotPreview"
            class="m1 preview-image"
            alt=""
            @load="snapShotLoaded = true"
            :src="snapShotPreview"
          />
          <div v-else class="flex flex-col items-center justify-center">
            <UISpin
              v-if="
                selectedFunnelStep?.value &&
                pageDataDownloadUrl &&
                !snapShotLoaded
              "
              class="flex"
            />
            <div v-else class="flex flex-col items-center justify-center">
              <Image03Icon class="h-5 w-5" />
              <p v-if="selectedFunnelStep?.value && !pageDataDownloadUrl">
                {{ t('common.emptyPage') }}
              </p>
              <p v-if="!selectedFunnelStep?.value">
                {{ t('common.noPageSelected') }}
              </p>
            </div>
          </div>
        </div>
      </div>
    </UIModalContent>
    <template #footer>
      <UIModalFooter
        :positiveText="t('common.import')"
        :negativeText="t('common.cancel')"
        :loading="loading"
        :disabled="!selectedFunnel?.value || !selectedFunnelStep?.value"
        @positive-click="importStepOrPage"
        @negative-click="closeImportStepModal"
        id="modal-footer"
        type="primary"
      >
      </UIModalFooter>
    </template>
  </UIModal>
</template>
