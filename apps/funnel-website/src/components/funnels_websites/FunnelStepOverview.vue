<script lang="ts" setup>
import { useFunnelPagesHelper } from '@/composition/useFunnelPagesHelper'
import { useVueI18n } from '@/plugin/vue-i18n'
import { Funnel, FunnelServices, Step } from '@/service/FunnelService'
import { FunnelPage } from '@/types'
import {
  Copy02Icon,
  LinkExternal01Icon,
  Settings01Icon,
  Trash01Icon,
} from '@gohighlevel/ghl-icons/24/outline'
import { UIButton, UISpin, UITooltip } from '@gohighlevel/ghl-ui'
import { orderBy } from 'lodash'
import {
  computed,
  inject,
  onBeforeMount,
  onBeforeUnmount,
  onMounted,
  ref,
} from 'vue'
import ArchivedPages from './ArchivedPages.vue'
import FunnelPagesInStepOverview from './FunnelPagesInStepOverview.vue'
import ImportFunnelStepModal from './ImportFunnelStepModal.vue'

const props = defineProps<{
  funnel: Funnel
  cloningFunnelStep: boolean
  importingFunnelStep: boolean
  route: any
  editorActiveViewers: any
  stepId: string
  funnelStep: Step
  funnelIsWebsite: boolean
  isLoading: boolean
}>()

const { getFunnelDomain, getValidUrl, importStepOrPageHelper } =
  useFunnelPagesHelper()

const t = useVueI18n()

const store = inject<any>('store')
const emitter = inject<any>('emitter')

const funnelPages = ref<FunnelPage[]>([])
const fetchingFunnelPages = ref(true)
const archivedPages = ref<FunnelPage[]>([])

const showImportModal = ref(false)
const importingPageIndex = ref<number>(0)
const funnelDomain = ref('')

const locationId = store.state.locations.currentLocation.id

onMounted(async () => {
  funnelDomain.value = await getFunnelDomain(props.funnel.domainId)
  await fetchDetails()
})

const funnelStepUrl = computed((): string => {
  const url = `${funnelDomain.value}${props.funnelStep.url}`
  return getValidUrl(encodeURIComponent(url))
})

const fetchFunnelPages = async (pages: string[]) => {
  fetchingFunnelPages.value = true

  const funnelPageRequests = pages.map(p => FunnelServices.getFunnelPageById(p))

  await Promise.all(funnelPageRequests)
    .then(data => {
      funnelPages.value = data.map(data => data.data)
    })
    .catch(err => console.error(err))
    .finally(() => (fetchingFunnelPages.value = false))
}

const fetchArchivedPages = async () => {
  const { data: funnelPages } = await FunnelServices.getFunnelPages({
    funnelId: props.funnel._id,
    locationId,
  })

  archivedPages.value = orderBy(funnelPages, ['updatedAt'], ['desc']).filter(
    x => x.stepId === props.stepId && x.deleted === true
  )
}

const restorePage = async page => {
  if (props.funnelStep.split) return alert(t('funnel.cannotRestore1'))

  if (props.funnelStep.pages.length > 1)
    return alert(t('funnel.cannotRestore2'))

  try {
    await FunnelServices.updateFunnelAndPage({
      funnelId: props.funnel._id,
      locationId: locationId,
      restoreArchivePageId: page._id,
    })
  } catch (error) {
    console.error('Error restoring funnel page', error)
  } finally {
    fetchingFunnelPages.value = true
    setTimeout(async () => {
      emitter.emit('refreshFunnelPage')
      fetchingFunnelPages.value = false
    }, 3000)
  }
}

const openFunnelStepUrl = () => {
  window.open(funnelStepUrl.value)
}

const openImportModal = (index: number) => {
  showImportModal.value = true
  importingPageIndex.value = index
}

const _importStepOrPage = async ({
  funnelIdToImport,
  stepIdToImport,
  pageIndexToImport,
}) => {
  await importStepOrPageHelper(
    funnelIdToImport,
    stepIdToImport,
    pageIndexToImport,
    props.funnel._id,
    props.stepId,
    importingPageIndex.value
  )
  showImportModal.value = false
}

const fetchDetails = async () => {
  const { pages } = props.funnelStep
  if (pages?.length) {
    await Promise.all([fetchFunnelPages(pages), fetchArchivedPages()])
  }
}

onBeforeMount(() => {
  emitter.on('fetchPages', fetchDetails)
  emitter.on('openImportModal', openImportModal)
})

onBeforeUnmount(() => {
  emitter.off('fetchPages', fetchDetails)
  emitter.off('openImportModal', openImportModal)
})
</script>

<template>
  <UISpin v-if="isLoading || fetchingFunnelPages" class="flex mt-4" />
  <div class="" id="overview-tab" v-else>
    <div>
      <div
        v-if="funnelDomain"
        class="flex justify-between w-full mt-2 bg-gray-50"
      >
        <div class="flex items-center">
          <UIButton
            id="preview-link"
            class="mr-2"
            @click="emitter.emit('onStepTabClick', 'publishing')"
          >
            <Settings01Icon class="w-4 h-5" />
          </UIButton>
          <span class="text-black"> {{ funnelStepUrl }}</span>
        </div>
        <UITooltip v-if="funnelDomain" trigger="hover" placement="bottom">
          <template #trigger>
            <UIButton id="preview-link" @click="openFunnelStepUrl">
              <LinkExternal01Icon class="w-4 h-5" />
            </UIButton>
          </template>
          {{ t('common.viewPage') }}
        </UITooltip>
      </div>
      <div v-else class="mt-2">
        {{ t('common.pleaseAddDomain') }}
      </div>
      <FunnelPagesInStepOverview
        v-if="!fetchingFunnelPages"
        :funnel="funnel"
        :funnelDomain="funnelDomain"
        :funnelIsWebsite="funnelIsWebsite"
        :funnelStep="funnelStep"
        :funnelPages="funnelPages"
        :importingFunnelStep="importingFunnelStep"
        :stepId="stepId"
        :route="route"
        :editorActiveViewers="editorActiveViewers"
        :importingPageIndex="importingPageIndex"
      />
      <div class="flex justify-end">
        <div class="overview-footer-left"></div>
        <div class="flex mt-4 space-x-2">
          <UIButton
            id="delete-funnel-step"
            type="error"
            @click="
              emitter.emit('showDeleteStepModal', {
                step: props.funnelStep,
                funnelId: props.funnel._id,
                isFunnelWebsite: false,
              })
            "
          >
            <Trash01Icon class="w-4 h-4 mr-2"></Trash01Icon>
            {{ t('funnel.deleteFunnelStep') }}
          </UIButton>
          <UIButton
            id="clone-funnel-step"
            :disabled="cloningFunnelStep"
            :loading="cloningFunnelStep"
            @click="emitter.emit('toggleCloneFunnelModal', true)"
          >
            <Copy02Icon class="w-4 h-4 mr-2"></Copy02Icon>

            {{ t('funnel.cloneFunnelStep') }}
          </UIButton>
        </div>
      </div>
    </div>
    <ArchivedPages
      v-if="archivedPages.length && !fetchingFunnelPages"
      :pages="archivedPages"
      @restorePage="restorePage"
    />
    <ImportFunnelStepModal
      v-if="showImportModal"
      :show="showImportModal"
      :funnelIsWebsite="funnelIsWebsite"
      :stepId="stepId"
      :loading="importingFunnelStep"
      @closeImportFunnelStepModal="showImportModal = false"
      @importStepOrPage="_importStepOrPage"
    />
  </div>
</template>
