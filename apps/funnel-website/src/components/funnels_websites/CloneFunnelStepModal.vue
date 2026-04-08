<script lang="ts" setup>
import { useFunnelPagesHelper } from '@/composition/useFunnelPagesHelper'
import { useVueI18n } from '@/plugin/vue-i18n'
import { Funnel, FunnelServices, Step } from '@/service/FunnelService'
import { FUNNEL_TYPE } from '@/types'
import {
  CheckDone01Icon,
  Copy02Icon,
  CornerUpRightIcon,
} from '@gohighlevel/ghl-icons/24/outline'
import {
  UIButton,
  UIModal,
  UIModalContent,
  UIModalHeader,
  UISelect,
} from '@gohighlevel/ghl-ui'
import { computed, inject, ref, watch } from 'vue'
import UILocationPicker from '../common/UILocationPicker.vue'

const props = defineProps<{
  show: boolean
  funnel: Funnel
  step: Step
  funnelIsWebsite: boolean
  stepName: string
}>()

const emitter = inject<any>('emitter')

const { processCloningStep } = useFunnelPagesHelper()

const t = useVueI18n()
const selectedLocation = ref<[]>([])
const fetchingFunnels = ref(false)
const errorInFetchingFunnels = ref(false)
const funnels = ref<[]>([])
const maxSelectableFunnels = ref(25)
const selectedFunnels = ref<[]>([])
const isCloning = ref(false)
const isCloningToAcross = ref(false)

const entityName = computed(() => {
  return `${props.funnelIsWebsite ? t('common.website') : t('common.funnel')}`
})

const fetchFunnels = async (locationId: string) => {
  fetchingFunnels.value = true
  errorInFetchingFunnels.value = false

  try {
    const { data } = await FunnelServices.fetchFunnels({
      locationId,
    })
    const allFunnels = data.funnels

    funnels.value = allFunnels.reduce((agg: any[], funnel: any) => {
      const { name, _id: id } = funnel

      if (
        props.funnelIsWebsite &&
        (funnel.type === FUNNEL_TYPE.WEBSITE ||
          funnel.type === FUNNEL_TYPE.WEBINAR)
      ) {
        return [...agg, { label: name, id, value: id }]
      } else if (
        !props.funnelIsWebsite &&
        (!funnel.type || funnel.type === FUNNEL_TYPE.FUNNEL)
      ) {
        return [...agg, { label: name, id, value: id }]
      }

      return agg
    }, [])
  } catch (error) {
    console.error('Error while fetching funnels', error)
    errorInFetchingFunnels.value = true
  }
  fetchingFunnels.value = false
}
const cloneStepAcrossFunnels = async () => {
  isCloningToAcross.value = true
  await processCloningStep({
    params: {
      funnelIds: selectedFunnels.value,
      locationId: selectedLocation.value,
    },
    funnelId: props.funnel._id,
    stepToClone: props.step,
    funnelIsWebsite: props.funnelIsWebsite,
  })
}

const cloneStepToSameFunnelOrWebsite = async () => {
  isCloning.value = true
  await processCloningStep({
    funnelId: props.funnel._id,
    stepToClone: props.step,
    funnelIsWebsite: props.funnelIsWebsite,
  })
}

watch(
  () => selectedLocation.value,
  newValue => {
    if (typeof newValue === 'string') fetchFunnels(newValue)
    selectedFunnels.value = []
  }
)
watch(
  () => props.show,
  newValue => {
    if (!newValue) {
      selectedFunnels.value = []
      isCloning.value = false
      isCloningToAcross.value = false
    }
  }
)
</script>

<template>
  <UIModal :show="show" :width="650" id="delete-funnel-product-modal">
    <template #header>
      <UIModalHeader
        id="delete-funnel-header"
        type="primary"
        :title="`${t('common.clone')} ${stepName}`"
        :icon="CheckDone01Icon"
        @close="emitter.emit('toggleCloneFunnelModal', false)"
      >
      </UIModalHeader>
    </template>
    <UIModalContent class="pt-0 flex">
      <div class="border-r flex flex-col justify-between pr-2 w-1/2">
        <span>{{ t('common.addToSameEntity') }} {{ entityName }}</span>
        <h6>{{ t('common.thisWillAddToCurrentEntity') }} {{ entityName }}</h6>
        <UIButton
          id="clone-funnel-step-current-funnel-button"
          :loading="isCloning"
          :disabled="funnel.steps.length >= 500 || isCloningToAcross"
          class="whitespace-pre-line"
          @click="cloneStepToSameFunnelOrWebsite"
          ><Copy02Icon class="h-4 w-4 mr-2" />
          {{
            funnelIsWebsite
              ? funnel.isStoreActive
                ? t('store.cloneToStore')
                : t('website.cloneToWebsite')
              : t('funnel.cloneToFunnel')
          }}
        </UIButton>
      </div>
      <div class="pl-2 flex flex-col justify-between w-1/2">
        <div>
          <label for="clone-funnel-step-location">{{ t('common.selectLocation') }}</label>
          <UILocationPicker
            v-model="selectedLocation"
            :add-current-location="true"
          />
          <label for="clone-funnel-step-multiple" class="mt-2"
            >{{ t('common.addToMultiple') }} {{ entityName }}</label
          >
          <div v-if="errorInFetchingFunnels">
            {{ t('common.errorFetching') }} {{ entityName }}
          </div>
          <div v-else>
            <UISelect
              id="funnels"
              v-model:value="selectedFunnels"
              :options="funnels"
              :multiple="true"
              :maxTagCount="4"
              placeholder=""
              :loading="fetchingFunnels"
            />
            <label for="clone-funnel-step-upto"
              >{{ t('common.selectUpto') }} {{ maxSelectableFunnels }}
              {{ entityName }}</label
            >
          </div>
        </div>
        <UIButton
          id="clone-funnel-step-current-funnel-button"
          class="whitespace-pre-line mt-2"
          type="primary"
          :disabled="
            isCloning ||
            selectedLocation.length === 0 ||
            selectedFunnels.length === 0
          "
          :loading="isCloningToAcross"
          @click="cloneStepAcrossFunnels"
          ><CornerUpRightIcon class="h-4 w-4 mr-2" /> {{ t('common.add') }}
          {{ funnelIsWebsite ? t('common.page') : t('common.step') }}
          {{ t('common.selectedTo') }}
          {{ entityName }}
        </UIButton>
      </div>
    </UIModalContent>
  </UIModal>
</template>
