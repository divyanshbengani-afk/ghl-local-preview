<script lang="ts" setup>
import { useFunnelPagesHelper } from '@/composition/useFunnelPagesHelper'
import { useVueI18n } from '@/plugin/vue-i18n'
import { Step } from '@/service/FunnelService'
import {
  CheckCircleIcon,
  PlusIcon,
  XCloseIcon,
} from '@gohighlevel/ghl-icons/24/outline'
import { UIButton } from '@gohighlevel/ghl-ui'
import { unwrapValue } from '@platform-ui/vue-compat-utils'
import { computed, inject, ref, watch } from 'vue'
import { VueDraggableNext as Draggable } from 'vue-draggable-next'
import { useRouter } from 'vue-router'
import FunnelStepIcon from './FunnelStepIcon.vue'
const props = defineProps<{
  steps: Step[]
  funnelId: string
  locationId: string
  currentStepTab: string
  currentStep: Step
  funnelIsWebsite: boolean
}>()

const emit = defineEmits<{
  (e: 'onClickStep', payload: string): void
  (e: 'showAddNewStep'): void
}>()

const { stepsReordered } = useFunnelPagesHelper()

const t = useVueI18n()
const store = inject<any>('store')
const router = useRouter()
const emitter = inject<any>('emitter')
const selectedStepId = ref(props.currentStep?.id)

const stepsInFunnel = ref(props.steps)

const getSideBarVersion = computed((): string => {
  return store.getters['sidebarv2/getVersion']
})
const goTo = (stepId: string) => {
  const routeName =
    getSideBarVersion.value == 'v2' ? 'funnel-steps-v2' : 'funnel_steps'
  router.push({
    name: routeName,
    params: {
      step_id: stepId,
      location_id: props.locationId,
      funnel_id: props.funnelId,
    },
  })
}
const onClickStep = (stepId: string, isDelete = false) => {
  emitter.emit('showLoader', true)
  goTo(stepId)
  emitter.emit('refreshFunnelPage', { isDelete })
  if (props.currentStepTab) {
    selectedStepId.value = stepId
    setTimeout(() => {
      const currentParams = unwrapValue(router.currentRoute)?.params
      const newParams = {
        ...currentParams,
        step_id: stepId,
      }

      if (currentParams.step_id !== stepId) {
        router.push({
          name: props.currentStepTab,
          params: newParams,
        })
      }

      emit('onClickStep', stepId)
    }, 50)
  }
}
const showDeleteModal = step => {
  onClickStep(step.id, true)
  emitter.emit('showDeleteStepModal', {
    step,
    funnelId: props.funnelId,
    isFunnelWebsite: props.funnelIsWebsite,
  })
}

const onChangeOrder = async () => {
  await stepsReordered(stepsInFunnel.value)
}

watch(
  () => props.steps,
  newSteps => {
    if (newSteps) stepsInFunnel.value = newSteps
  }
)

watch(
  () => props.currentStep,
  newValue => {
    selectedStepId.value = newValue?.id
  }
)
</script>
<template>
  <div class="steps-sidebar" id="steps-sidebar">
    <div class="flex items-center p-4">
      <CheckCircleIcon class="w-5 h-5 mr-3 stroke-green-500" />
      <span class="text-xl">{{ t('funnel.funnelSteps') }}</span>
    </div>
    <div class="border-t border-t-slate-200" />
    <Draggable
      class="overflow-auto steps-list"
      v-model="stepsInFunnel"
      @change="onChangeOrder"
    >
      <div
        id="step-container"
        :class="[
          'flex steps pointer relative',
          selectedStepId === step.id
            ? 'border-green-500 border-b bg-white'
            : '',
        ]"
        active-class="active"
        :key="step.id"
        v-for="(step, index) in stepsInFunnel"
      >
        <FunnelStepIcon
          :funnelStepType="step.type"
          :isActive="selectedStepId === step.id"
          :show-arrow="index !== stepsInFunnel?.length - 1"
        />
        <div
          class="text-sm py-2.5 px-5 w-4/5 text-black"
          @click="onClickStep(step.id)"
        >
          <span class="line-clamp-2">{{ step.name }}</span>
        </div>
        <div id="delete-step" @click="() => showDeleteModal(step)">
          <XCloseIcon class="h-full w-6 absolute right-0 stroke-red-600 mx-3" />
        </div>
      </div>
    </Draggable>
    <div class="border-t border-t-slate-200" />
    <div class="px-2">
      <UIButton
        id="add-step"
        :disabled="stepsInFunnel.length >= 500"
        @click="emit('showAddNewStep')"
        type="primary"
        class="w-full justify-center mt-5 whitespace-normal break-words"
      >
        <PlusIcon class="w-4 h-4 mr-3" />
        <span class="whitespace-normal break-words text-left flex-1">{{
          t('funnel.addNewStep')
        }}</span>
      </UIButton>
    </div>
  </div>
</template>
<style>
.steps-sidebar {
  background: #e7f3fe;
  width: 100%;
}
#steps-sidebar .pb-5 {
  padding-bottom: 1.25rem !important;
}
#steps-sidebar .p-5 {
  padding: 1.25rem !important;
}
#steps-sidebar .p-4 {
  padding: 1rem !important;
}
#steps-sidebar .px-4 {
  padding-left: 1rem !important;
  padding-right: 1rem !important;
}
#steps-sidebar .m-5 {
  margin: 1.25rem !important;
}
#steps-sidebar .px-5 {
  padding-left: 1.25rem !important;
  padding-right: 1.25rem !important;
}
#steps-sidebar .py-5 {
  padding-top: 1.25rem !important;
  padding-bottom: 1.25rem !important;
}
#steps-sidebar .mb-5 {
  margin-bottom: 1.25rem !important;
}
#steps-sidebar .mt-5 {
  margin-top: 1.25rem !important;
}
#delete-step {
  display: none;
}
#step-container:hover #delete-step {
  display: block;
}
.steps-list {
  min-height: calc(100% - 140px);
  max-height: 575px;
}
@media (min-width: 992px) {
  .steps-sidebar {
    -webkit-box-flex: 0;
    -ms-flex: 0 0 25%;
    flex: 0 0 25%;
    max-width: 25%;
  }
}
</style>
