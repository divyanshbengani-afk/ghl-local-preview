<script lang="ts" setup>
import { useFunnelPagesHelper } from '@/composition/useFunnelPagesHelper'
import { useVueI18n } from '@/plugin/vue-i18n'
import { Funnel, Step } from '@/service/FunnelService'
import { FUNNEL_TYPE, FunnelStep } from '@/types/Funnel'
import { PlusIcon } from '@gohighlevel/ghl-icons/24/outline'
import { UIButton } from '@gohighlevel/ghl-ui'
import { unwrapValue } from '@platform-ui/vue-compat-utils'
import {
  computed,
  inject,
  onBeforeMount,
  onBeforeUnmount,
  onMounted,
  ref,
} from 'vue'
import { useRouter } from 'vue-router'
import AddNewStepModal from '../common/AddNewStepModal.vue'
import EditPageModal from '../common/EditPageModal.vue'
import CloneFunnelStepModal from './CloneFunnelStepModal.vue'
import ConfirmDeleteModal from './ConfirmDeleteModal.vue'
import FunnelStepDetails from './FunnelStepDetails.vue'
import FunnelStepsList from './FunnelStepsList.vue'
import StepFlowView from './StepFlowView.vue'
import WebsitePageCard from './WebsitePageCard.vue'
const t = useVueI18n()

const props = defineProps<{
  editorActiveViewers: any
  isV2SideBarEnabled: boolean
  route?: any
}>()

const router = useRouter()
const emitter = inject<any>('emitter')

const locationId = ref(unwrapValue(router?.currentRoute)?.params?.location_id)
const cloningFunnelStep = ref(false)
const stepToClone = ref({})
const currentStepTab = ref('')
const selectedStepId = ref('')
const deletingStep = ref(false)
const showDeleteModal = ref(false)
const pageIdToDelete = ref('')
const funnelStep = ref<FunnelStep>()
const isLoading = ref(false)
const showCloneFunnelStepModal = ref(false)
const currentStepId = ref('')
const selectedStepName = ref('')

const deleteStepDetails = ref<{
  step: Step
  funnelId: string
  isFunnelWebsite: boolean
}>()

const {
  funnel,
  funnelId,
  showEditPageModal,
  pageToEdit,
  refreshFunnelPage,
  importingFunnelStep,
  showNewStepModal,
  fetchFunnel,
  openFunnelStep,
  stepsReordered,
  deleteFunnelStep,
  deleteFunnelPage,
} = useFunnelPagesHelper()

onMounted(async () => {
  try {
    await fetchFunnel()
    if (!funnelIsWebsite.value) {
      // visit the first step by default
      const { params } = props.route

      if (!params?.step_id && funnel.value.steps[0]?.id) {
        openFunnelStep(funnel.value.steps[0]?.id)
      }
    }
  } catch (e) {
    console.error('error fetching funnel', e)
  }
})

const funnelIsWebsite = computed((): boolean => {
  return (
    funnel.value?.type === FUNNEL_TYPE.WEBSITE ||
    funnel.value?.type === FUNNEL_TYPE.WEBINAR
  )
})

const funnelSteps = computed((): Step[] => {
  if (!funnel.value) return []
  const tempFunnel = funnel.value as Funnel

  return tempFunnel?.steps?.sort(
    (stepA: Step, stepB: Step) => stepA.sequence - stepB.sequence
  )
})

const funnelHasStepsAdded = computed((): boolean => {
  return funnelSteps.value?.length > 0
})

const currentStep = computed({
  get: (): Step => {
    const stepId = funnelIsWebsite.value
      ? currentStepId.value
      : props.route?.params?.step_id
    const step = funnel.value?.steps?.find((s: any) => s.id === stepId)
    return step
  },
  set: updatedStep => {
    return updatedStep
  },
})

const currentStepHasPages = computed((): boolean => {
  if (currentStep.value && currentStep.value?.pages) {
    return currentStep.value?.pages?.length > 0
  }
  return false
})

// Flow view toggle state
const stepsViewMode = ref<'list' | 'flow'>('list')

const showDeleteStepModal = (payload: {
  step: Step
  funnelId: string
  isFunnelWebsite: boolean
}) => {
  showDeleteModal.value = true
  deleteStepDetails.value = payload
}

const hideDeleteModal = () => {
  deletingStep.value = false
  showDeleteModal.value = false
}

const showDeletePageModal = ({
  pageId,
  step,
}: {
  pageId: string
  step: FunnelStep
}) => {
  showDeleteModal.value = true
  pageIdToDelete.value = pageId
  funnelStep.value = step
}

const onClickDelete = async () => {
  deletingStep.value = true
  if (pageIdToDelete.value) {
    await deleteFunnelPage({
      pageId: pageIdToDelete.value,
      step: funnelStep.value,
      funnelId: funnel.value._id,
    })
    return
  }
  await deleteFunnelStep(deleteStepDetails.value)
  deletingStep.value = false
}

const handleFunnelRefresh = async response => {
  await updateFunnel()
  refreshFunnelPage.value = true
  importingFunnelStep.value = false
  if (!response?.isDelete) {
    showDeleteModal.value = false
  }
  closeNewStepModal()
  deletingStep.value = false
  pageIdToDelete.value = ''
  isLoading.value = false
  showEditPageModal.value = false
  if (!funnelIsWebsite.value) emitter.emit('onStepTabClick', 'overview')
  if (response?.openFirstStep) openFunnelStep(funnel.value?.steps[0]?.id)
}

const updateFunnel = async () => {
  await fetchFunnel()
  const currentStepId = props.route?.params?.step_id
  if (!currentStepId) return
  currentStep.value = funnel.value?.steps?.find(
    (s: any) => s.id === currentStepId
  )
  emitter.emit('fetchPages')
}

const closeNewStepModal = () => {
  showNewStepModal.value = false
}

const setPageDetailToEdit = pageDetails => {
  pageToEdit.value = pageDetails
  showEditPageModal.value = true
  if (currentStepId.value !== pageDetails.stepId) {
    setCurrentStepId(pageDetails.stepId)
    currentStep.value = funnel.value?.steps?.find(
      (s: any) => s.id === currentStepId.value
    )
  }
}

const showImportingModal = () => {
  importingFunnelStep.value = true
}

const setLoader = value => {
  isLoading.value = value
}

const setCurrentStepTab = newTab => {
  currentStepTab.value = newTab
}

const toggleCloneFunnelModal = value => {
  if (currentStep.value?.name) {
    selectedStepName.value = currentStep.value.name
  }
  showCloneFunnelStepModal.value = value
}

const toggleEditPageModal = value => {
  showEditPageModal.value = value
}

const toggleAddPageModal = value => {
  showNewStepModal.value = value
}

const setCurrentStepId = step => {
  currentStepId.value = step
}
onBeforeMount(() => {
  emitter.on('showDeletePageModal', showDeletePageModal)
  emitter.on('showDeleteStepModal', showDeleteStepModal)
  emitter.on('onClickDelete', onClickDelete)
  emitter.on('hideDeleteModal', hideDeleteModal)
  emitter.on('showEditPageModal', setPageDetailToEdit)
  emitter.on('importingFunnelStep', showImportingModal)
  emitter.on('refreshFunnelPage', handleFunnelRefresh)
  emitter.on('showLoader', value => setLoader(value))
  emitter.on('closeAddNewStepModal', closeNewStepModal)
  emitter.on('updateCurrentTab', newTab => setCurrentStepTab(newTab))
  emitter.on('toggleCloneFunnelModal', toggleCloneFunnelModal)
  emitter.on('toggleEditPageModal', toggleEditPageModal)
  emitter.on('toggleAddPageModal', toggleAddPageModal)
  emitter.on('setCurrentStepId', setCurrentStepId)
})

onBeforeUnmount(() => {
  emitter.off('showDeletePageModal', showDeletePageModal)
  emitter.off('showDeleteStepModal', showDeleteStepModal)
  emitter.off('onClickDelete', onClickDelete)
  emitter.off('hideDeleteModal', hideDeleteModal)
  emitter.off('showEditPageModal', setPageDetailToEdit)
  emitter.off('importingFunnelStep', showImportingModal)
  emitter.off('refreshFunnelPage', handleFunnelRefresh)
  emitter.off('showLoader', value => setLoader(value))
  emitter.off('closeAddNewStepModal', closeNewStepModal())
  emitter.off('updateCurrentTab', newTab => setCurrentStepTab(newTab))
  emitter.off('toggleCloneFunnelModal', toggleCloneFunnelModal)
  emitter.off('toggleEditPageModal', toggleEditPageModal)
  emitter.on('setCurrentStepId', setCurrentStepId)
})
</script>
<template>
  <div v-if="funnel" class="" id="steps-tab" role="tabpanel">
    <div v-if="funnelIsWebsite" class="hl_funnels--website-pages">
      <!-- Top bar: Add page button + view toggle -->
      <div class="flex items-center justify-between mt-2 mb-1 flex-wrap gap-2">
        <!-- View toggle (only when pages exist) -->
        <div v-if="funnelHasStepsAdded" class="flex border border-gray-200 rounded-lg overflow-hidden">
          <button
            class="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium transition-colors"
            :class="stepsViewMode === 'list' ? 'bg-gray-900 text-white' : 'bg-white text-gray-600 hover:bg-gray-50'"
            @click="stepsViewMode = 'list'"
          >
            <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
              <rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="3" y1="15" x2="21" y2="15"/><line x1="9" y1="3" x2="9" y2="21"/>
            </svg>
            {{ t('common.list') }}
          </button>
          <button
            class="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium transition-colors border-l border-gray-200"
            :class="stepsViewMode === 'flow' ? 'bg-gray-900 text-white' : 'bg-white text-gray-600 hover:bg-gray-50'"
            @click="stepsViewMode = 'flow'"
          >
            <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
              <circle cx="5" cy="12" r="2"/><circle cx="19" cy="5" r="2"/><circle cx="19" cy="19" r="2"/>
              <line x1="7" y1="12" x2="17" y2="6"/><line x1="7" y1="12" x2="17" y2="18"/>
            </svg>
            {{ t('steps.flowView') }}
          </button>
        </div>

        <UIButton
          id="add-step"
          :disabled="funnel.steps.length >= 500"
          type="primary"
          class="justify-center"
          @click="showNewStepModal = true"
        >
          <PlusIcon class="w-4 h-4 mr-3" /> {{ t('website.addNewPage') }}
        </UIButton>
      </div>

      <!-- Flow view for website pages -->
      <StepFlowView
        v-if="stepsViewMode === 'flow' && funnelHasStepsAdded"
        :steps="funnelSteps"
        class="mt-3"
      />

      <!-- Card grid view (default) -->
      <div v-if="stepsViewMode === 'list'" class="flex flex-wrap mt-4">
        <div
          class="relative px-3"
          v-for="step in funnelSteps"
          :key="step.id"
          id="website-card"
        >
          <WebsitePageCard
            :step="step"
            :funnel="funnel"
            :funnelIsWebsite="funnelIsWebsite"
            :cloning-web-page="cloningFunnelStep && stepToClone.id === step.id"
            :orderFormVersion="funnel.orderFormVersion"
          />
        </div>
      </div>
    </div>
    <div v-else class="mt-3">
      <!-- View mode toggle (only shown when steps exist) -->
      <div v-if="funnelHasStepsAdded" class="flex items-center justify-between mb-3">
        <div class="flex border border-gray-200 rounded-lg overflow-hidden">
          <button
            class="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium transition-colors"
            :class="stepsViewMode === 'list' ? 'bg-gray-900 text-white' : 'bg-white text-gray-600 hover:bg-gray-50'"
            @click="stepsViewMode = 'list'"
          >
            <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
              <rect x="3" y="3" width="18" height="18" rx="2"/><line x1="3" y1="9" x2="21" y2="9"/><line x1="3" y1="15" x2="21" y2="15"/><line x1="9" y1="3" x2="9" y2="21"/>
            </svg>
            {{ t('common.list') }}
          </button>
          <button
            class="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium transition-colors border-l border-gray-200"
            :class="stepsViewMode === 'flow' ? 'bg-gray-900 text-white' : 'bg-white text-gray-600 hover:bg-gray-50'"
            @click="stepsViewMode = 'flow'"
          >
            <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" stroke-width="2" viewBox="0 0 24 24">
              <circle cx="5" cy="12" r="2"/><circle cx="19" cy="5" r="2"/><circle cx="19" cy="19" r="2"/>
              <line x1="7" y1="12" x2="17" y2="6"/><line x1="7" y1="12" x2="17" y2="18"/>
            </svg>
            {{ t('steps.flowView') }}
          </button>
        </div>
      </div>

      <!-- Flow view -->
      <StepFlowView
        v-if="stepsViewMode === 'flow' && funnelHasStepsAdded"
        :steps="funnelSteps"
        class="mb-4"
      />

      <!-- List view -->
      <div v-if="stepsViewMode === 'list'" class="flex flex-wrap">
        <FunnelStepsList
          :steps="funnelSteps"
          :funnel-id="funnelId"
          :funnelIsWebsite="funnelIsWebsite"
          :location-id="locationId"
          :currentStepTab="currentStepTab"
          :currentStep="currentStep"
          @stepsReordered="stepsReordered"
          @onClickStep="e => (selectedStepId = e)"
          @showAddNewStep="showNewStepModal = true"
        />
        <FunnelStepDetails
          v-if="currentStepHasPages && currentStep"
          :step-details="currentStep"
          :isV2SideBarEnabled="isV2SideBarEnabled"
          :funnel="funnel"
          :editorActiveViewers="editorActiveViewers"
          :funnelIsWebsite="funnelIsWebsite"
          :cloning-funnel-step="cloningFunnelStep"
          :orderFormVersion="funnel.orderFormVersion"
          :isLoading="isLoading"
          :importingFunnelStep="importingFunnelStep"
          :route="route"
        />
      </div>

      <div
        class="funnel-step-details text-2xl text-center text-gray-500 pt-6 bg-white"
        v-if="!funnelHasStepsAdded"
      >
        {{ t('funnel.startByAddingNewStep') }}
      </div>
    </div>
  </div>
  <ConfirmDeleteModal
    :show="showDeleteModal"
    :warningText="t('common.deleteDomainWarningText')"
    :title="t('common.deleteSelectedDomain')"
    :loading="deletingStep"
    @onClickDelete="onClickDelete"
    @closeDeleteModal="showDeleteModal = false"
  />
  <AddNewStepModal
    :show="showNewStepModal"
    :funnelIsWebsite="funnelIsWebsite"
    :domainId="funnel?.domainId"
    :funnel="funnel"
  />
  <EditPageModal
    :show="showEditPageModal"
    :pageToEdit="pageToEdit"
    :currentStep="currentStep"
    :domainId="funnel?.domainId"
    :funnelIsWebsite="funnelIsWebsite"
    :funnel="funnel"
  />
  <CloneFunnelStepModal
    :show="showCloneFunnelStepModal"
    :funnel="funnel"
    :step="currentStep"
    :funnelIsWebsite="funnelIsWebsite"
    :stepName="selectedStepName"
  />
</template>
<style scoped>
.no-steps-message {
  font-size: 36px;
  margin-top: 36px;
  text-align: center;
}
</style>
