<script lang="ts" setup>
import XMLSiteMapStepOne from '@/components/XMLSiteMapStepOne.vue'
import XMLSiteMapStepTwo from '@/components/XMLSiteMapStepTwo.vue'
import { CustomMapping } from '@/types'
import {
  UIContentWrap,
  UIModal,
  UIModalContent,
  UIModalFooter,
  UIModalHeader,
  UISpin,
  UIStep,
  UISteps,
} from '@gohighlevel/ghl-ui'
import moment from 'moment'
import { PropType, computed, inject, ref, watch } from 'vue'
import { useVueI18n } from '../plugin/vue-i18n'
import { Domain, DomainServices } from '../service/DomainService'
import { FunnelServices } from '../service/FunnelService'
import { useRoute } from 'vue-router'

const props = defineProps({
  show: {
    type: Boolean,
  },
  domain: {
    type: Object as PropType<Domain>,
    default: undefined,
  },
})

const route = useRoute()
const t = useVueI18n()
const emit = defineEmits(['update:show', 'update:success'])
const currentStep = ref(1)
const funnelsData = ref([])
const loading = ref(false)
const customMapping = ref()
const submitting = ref(false)
const customMappingIdToEdit = ref()
const previewUrl = ref('')
const locationId = route?.params?.location_id ?? ''
const modalTitle = ref(`${t('modals.xmlSiteMap')}`)

watch(
  () => props.show,
  show => {
    if (show) {
      loadFunnelXMLLookups()
    }

    if (props.domain)
      previewUrl.value = `https://${props.domain.url}/sitemap.xml`
  }
)

const positiveText = computed(() => {
  if (currentStep.value === 1) return `${t('common.proceed')}`
  return currentStep.value === 2 && submitting.value
    ? `${t('common.generating')}`
    : currentStep.value === 2 && !submitting.value
    ? `${t('common.generate')} & ${t('common.save')}`
    : `${t('common.okay')}`
})

const negativeText = computed(() => {
  if (currentStep.value === 3) return ''
  return currentStep.value === 1 || currentStep.value === 3
    ? `${t('common.cancel')}`
    : `${t('common.back')}`
})

const onClickNewItem = () => {
  // Push new item to existing customMapping list
  customMappingIdToEdit.value = customMapping.value.length + 1
  customMapping.value.push({
    path: t('modals.customPathDefaultValue'),
    lastMod: moment().format('YYYY-MM-DD'),
    id: customMappingIdToEdit.value,
  })
}

const loadFunnelXMLLookups = async () => {
  try {
    loading.value = true

    const params = {
      locationId,
      domainId: props.domain._id,
    }
    const { data } = await FunnelServices.getFunnelsByLocationAndDomain(params)
    funnelsData.value = data.funnels
    customMapping.value = data.custom.map((item, index) => {
      item.id = index + 1
      return item
    })
    loading.value = false
  } catch (error) {
    loading.value = false
  }
}

const deleteCustomMapping = (item: CustomMapping) => {
  customMapping.value.splice(item, 1)
}

const editCustomMapping = (value: string, item: CustomMapping, key: string) => {
  customMapping.value.map(mapping => {
    if (item.id === mapping.id && key === 'path') mapping.path = value
    if (item.id === mapping.id && key === 'lastMod')
      mapping.lastMod = moment(value).format('YYYY-MM-DD')
    return mapping
  })
}

const onSelectFunnel = (funnelIndex: number, updatedFunnelObject: any) => {
  funnelsData.value.splice(funnelIndex, 1, updatedFunnelObject)
}

const onSelectAllPages = (isChecked: boolean, funnelId: string) => {
  funnelsData.value.map(funnelData => {
    if (funnelData.id === funnelId)
      funnelData.children?.map(child => {
        child.selected = isChecked
        return child
      })
  })
}

const onSelectPage = (
  funnelIndex: number,
  pageIndex: number,
  updatedPageObject: any
) => {
  funnelsData.value[funnelIndex].children.splice(
    pageIndex,
    1,
    updatedPageObject
  )
}

const generateXMLSiteMap = async () => {
  try {
    if (currentStep.value === 1) return (currentStep.value = 2)
    if (currentStep.value === 2) {
      submitting.value = true
      const params = {
        locationId,
        domainId: props.domain._id,
        mapping: funnelsData.value,
        custom: customMapping.value.map(mapping => {
          delete mapping.id
          return mapping
        }),
      }
      await DomainServices.generateXMLSiteMap(params)
      currentStep.value = currentStep.value + 1
      submitting.value = false
      customMappingIdToEdit.value = ''
      return
    }
    if (currentStep.value === 3) closeCallback()
  } catch (error) {
    submitting.value = false
    console.error(error)
  }
}

const cancelCallback = () => {
  customMappingIdToEdit.value = ''
  if (currentStep.value === 2) return (currentStep.value = 1)
  emit('update:show', false)
  currentStep.value = 1
}

const onCloseButtonClick = () => {
  emit('update:show', false)
  currentStep.value = 1
}

const closeCallback = () => {
  emit('update:show', false)
  currentStep.value = 1
}
</script>
<template>
  <UIModal :show="show" @update:show="closeCallback" id="xml-site-map-modal">
    <template #header>
      <UIModalHeader
        type="primary"
        :title="modalTitle"
        @close="onCloseButtonClick"
        id="xml-modal-header"
      >
      </UIModalHeader>
    </template>
    <UIModalContent class="pt-0">
      <UIContentWrap v-if="currentStep <= 2" class="p-3" id="xml-steps">
        <UISteps :current="currentStep">
          <UIStep />
          <UIStep />
        </UISteps>
      </UIContentWrap>
      <div v-if="currentStep === 1" id="xml-modal">
        <h6 class="flex justify-center">
          {{ t('modals.selectFunnelForSiteMap') }}
        </h6>
        <div class="w-full mt-2 border-t border-slate-100" />
        <UISpin v-if="loading" size="small" class="flex" />
        <XMLSiteMapStepOne
          v-if="!loading && funnelsData?.length"
          :funnelsData="funnelsData"
          @onSelectFunnel="onSelectFunnel"
          @onSelectAllPages="onSelectAllPages"
          @onSelectPage="onSelectPage"
        />
        <div
          v-else-if="!loading && !funnelsData.length"
          class="flex justify-center"
        >
          {{ t('common.noFunnelLookupsFound') }}
        </div>
      </div>
      <div v-else-if="currentStep === 2">
        <h6 class="flex justify-center">
          {{ t('modals.customXmlSitemap') }}
        </h6>
        <div class="w-full mt-2 border-t border-slate-100" />
        <div class="flex justify-end">
          <a size="sm" @click="onClickNewItem">{{ t('modals.addNew') }}</a>
        </div>
        <div v-if="customMapping?.length">
          <XMLSiteMapStepTwo
            :customMapping="customMapping"
            :customMappingIdToEdit="customMappingIdToEdit"
            @delete:customMapping="deleteCustomMapping"
            @edit:customMapping="editCustomMapping"
          />
        </div>
        <div v-else-if="!customMapping?.length" class="empty-placeholder">
          {{ t('common.emptyText') }}
        </div>
      </div>
      <div v-else class="sucess-info">
        {{ t('modals.xmlSuccessText') }}
        <a
          :href="previewUrl"
          target="_blank"
          class="font-medium text-curious-blue-600 hover:text-curious-blue-500"
          >{{ previewUrl }}</a
        >
      </div>
    </UIModalContent>
    <template #footer>
      <UIModalFooter
        :positiveText="positiveText"
        :negativeText="negativeText"
        @positive-click="generateXMLSiteMap"
        @negative-click="cancelCallback"
        id="modal-footer"
        data-testid="xml-sitemap-footer"
        type="primary"
      >
      </UIModalFooter>
    </template>
  </UIModal>
</template>
<style>
#xml-steps .n-steps {
  width: 30%;
  margin: auto;
}
#xml-steps .n-steps .n-step:last-child {
  flex: 0;
}
</style>
