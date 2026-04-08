<script name="FunnelWebsiteCreateModal" setup lang="ts">
import { useEvent } from '@/composition/useEvent'
import { useFunnelHelper } from '@/composition/useFunnelHelper'
import { useFunnelPagesHelper } from '@/composition/useFunnelPagesHelper'
import config from '@/config'
import { useVueI18n } from '@/plugin/vue-i18n'
import { Funnel, FunnelServices } from '@/service/FunnelService'
import { LoadTemplateParams, TemplateService } from '@/service/TemplateSevice'
import { FUNNEL_TYPE } from '@/types'
import { Star06Icon } from '@gohighlevel/ghl-icons/24/outline'
import {
  UICard,
  UIForm,
  UIFormItem,
  UIInput,
  UIModal,
  UIModalContent,
  UIModalFooter,
  UIModalHeader,
  UIRadio,
  UITag,
  UITextLgMedium,
  UITextSmNormal,
} from '@gohighlevel/ghl-ui'
import { FormInst, FormRules } from 'naive-ui/es/form'
import { inject, onMounted, ref, watch } from 'vue'
import { useRoute } from 'vue-router'
import CreateStorePagesProgressModal from './CreateStorePagesProgressModal.vue'

const props = defineProps<{
  showModal: boolean
  type: FUNNEL_TYPE
  showTemplateLibraryLink: boolean
  showFunnelAI: boolean
  isFunnelAICopilotEnabled: boolean
}>()

const emit = defineEmits<{
  (e: 'update:showModal', payload: boolean): void
  (e: 'success'): void
  (e: 'createFunnelUsingAI'): void
}>()

const t = useVueI18n()
const selectedCard = ref<'templateLibrary' | 'form' | 'ai'>('form')
const formRef = ref<{ getForm: () => FormInst } | null>()
const rules: FormRules = {
  name: {
    required: true,
    validator(_, value) {
      if (!value.trim()) {
        return new Error(t(`${props.type}.nameValidation`))
      }
      return true
    },
    trigger: ['input', 'blur'],
  },
}

const { sendNotification, delay } = useEvent()
const processing = ref(false)
const formValue = ref({ name: '' })
const showStoreCreateModal = ref(false)
const bus = inject<any>('emitter')
const route = useRoute()

const parentId = route?.query?.folder ?? undefined
const locationId = route?.params?.location_id
const {
  navigateToDetailsPage,
  funnelAI: { redirectToFunnelAIBuilder },
} = useFunnelHelper(props.type)
const { navigateToBuilderPage } = useFunnelPagesHelper()
const resetForm = () => {
  formValue.value.name = ''
  formRef.value?.getForm()?.restoreValidation?.()
  selectedCard.value = 'form'
}
const loadTemplateLibrary = () => {
  hideModal()
  const type =
    props.type === FUNNEL_TYPE.FUNNEL
      ? 'funnels'
      : props.type === FUNNEL_TYPE.STORE
        ? 'stores'
        : 'websites'
  const source =
    props.type === FUNNEL_TYPE.STORE
      ? 'store'
      : props.type === FUNNEL_TYPE.WEBSITE
        ? 'website'
        : undefined
  bus.emit('showTemplateLibrary', {
    type,
    source,
  })
}

const createUsingAI = () => {
  props.type != FUNNEL_TYPE.STORE
    ? emit('createFunnelUsingAI')
    : emit('update:showModal', false)
}

const hideModal = () => {
  resetForm()
  emit('update:showModal', false)
}

watch(selectedCard, () => {
  // or use rout query to check startTourGuide is available
  tourGuideConditionalTemplateSelection()
})

const onSelectType = (type: 'templateLibrary' | 'form' | 'ai') => {
  selectedCard.value = type
}

const saveFunnel = async () => {
  if (selectedCard.value === 'templateLibrary') {
    if (props.showTemplateLibraryLink) {
      loadTemplateLibrary()
    }
    return
  } else if (selectedCard.value === 'ai') {
    if (props.isFunnelAICopilotEnabled) {
      processing.value = true
      try {
        await redirectToFunnelAIBuilder()
      } catch (error) {
        console.error(error)
      } finally {
        processing.value = false
      }
      return
    }
    createUsingAI()
  }
  try {
    processing.value = true
    await formRef.value?.getForm()?.validate()
    if (props.type === FUNNEL_TYPE.STORE) showStoreCreateModal.value = true
    const params = {
      locationId,
      name: formValue.value.name,
      type: props.type === FUNNEL_TYPE.STORE ? FUNNEL_TYPE.WEBSITE : props.type,
      parentId,
    }

    const templateParams = {
      templateId: config.STORE_PRE_BUILT_TEMPLATE_ID,
      locationId,
      product: 'stores',
      parentId,
      extras: {
        name: formValue.value.name,
      },
    } as LoadTemplateParams

    const { data } =
      props.type === FUNNEL_TYPE.STORE
        ? await TemplateService.loadTemplate(templateParams)
        : await FunnelServices.createFunnel(params)
    await delay(4000)
    showStoreCreateModal.value = false
    if (props.type === FUNNEL_TYPE.STORE) {
      if (data?.data?.status === 'completed') {
        sendNotification({
          title: t(`${props.type}.createNotification`),
          description: `${formValue.value.name} ${t('common.hasBeenCreated')}.`,
          type: 'success',
        })
        emit('success')
        navigateToBuilderPage(data.data.target.pageId)
      } else if (
        data?.data?.status === 'processing' ||
        data?.data?.status === 'partial-completed'
      )
        sendNotification({
          title: t(`${props.type}.createNotification`),
          description: data.data.err,
        })
    } else {
      sendNotification({
        title: t(`${props.type}.createNotification`),
        description: `${data.name} ${t('common.hasBeenCreated')}.`,
        type: 'success',
      })
      emit('success')
      navigateToDetailsPage({ _id: data['id'] } as Funnel)
    }
    hideModal()
  } catch (err) {
    console.error(err)
  } finally {
    processing.value = false
  }
}

onMounted(() => {
  tourGuideConditionalTemplateSelection()
})

function tourGuideConditionalTemplateSelection() {
  try {
    if (window.location.search.includes('startTourGuide=true')) {
      if (
        // @ts-expect-error: tourGuide is not defined in the window object
        window?.driver?.tourSteps?.[0]?.eventName === 'CREATE_EMAIL_TEMPLATE'
      ) {
        selectedCard.value = 'templateLibrary'
      } else if (
        // @ts-expect-error: tourGuide is not defined in the window object
        window?.driver?.tourSteps?.[0]?.eventName === 'CREATE_FUNNEL'
      ) {
        selectedCard.value = 'form'
      }
    }
  } catch (err) {
    console.error(err)
  }
}
</script>

<template>
  <UIModal
    :width="showTemplateLibraryLink ? 848 : 550"
    :show="showModal && !showStoreCreateModal"
    id="modal"
  >
    <template #header>
      <UIModalHeader
        id="modal-header"
        type="primary"
        :title="t(`${props.type}.createModalTitle`)"
        @close="hideModal"
      >
      </UIModalHeader>
    </template>
    <!--  content goes here  -->
    <UIModalContent>
      <div
        class="flex justify-between gap-5 mb-3"
        id="choose-funnel-type-modal"
      >
        <UICard
          @click="onSelectType('form')"
          :id="`create-scratch-${type}-card`"
          class="w-full cursor-pointer"
          :class="[selectedCard === 'form' ? 'border-2 border-blue-500' : '']"
        >
          <template #header>
            <div class="flex justify-between">
              <UITextLgMedium
                v-if="type === FUNNEL_TYPE.STORE"
                class="text-gray-900"
              >
                {{ t(`${props.type}.createNewHeadline`) }}
              </UITextLgMedium>
              <UITextLgMedium v-else class="text-gray-900">{{
                t('common.createNewHeadline')
              }}</UITextLgMedium>
              <UIRadio
                id="form"
                :checked="selectedCard === 'form'"
                name="card"
                @change="selectedCard = 'form'"
              />
            </div>
            <UITextSmNormal class="text-gray-500">{{
              t(`${props.type}.createNewDescription`)
            }}</UITextSmNormal>
          </template>
          <div
            class="absolute left-[26px] top-[180px]"
            v-if="type === FUNNEL_TYPE.STORE"
          >
            <img
              src="../../assets/img/store/pre-built-store-thumbnail.png"
              :alt="t('store.preBuiltStoreThumbnailAlt')"
              class="h-[150px] w-[380px]"
            />
          </div>
          <UIForm
            :model="formValue"
            :rules="rules"
            ref="formRef"
            id="modal-form"
            :class="[
              type === FUNNEL_TYPE.STORE ? 'pt-9 pl-2 w-[300px] absolute' : '',
            ]"
          >
            <UIFormItem
              :label="
                type !== FUNNEL_TYPE.STORE
                  ? t(`${props.type}.createModalName`)
                  : ''
              "
              path="name"
            >
              <UIInput
                v-model="formValue.name"
                :placeholder="t(`${type}.createModalNamePlaceholder`)"
                id="name"
              />
            </UIFormItem>
          </UIForm>
        </UICard>
        <UICard
          @click="onSelectType('ai')"
          id="create-ai-card"
          class="w-full cursor-pointer"
          :class="[selectedCard === 'ai' ? 'border-2 border-blue-500' : '']"
          v-if="showFunnelAI && type === FUNNEL_TYPE.FUNNEL"
        >
          <template #header>
            <div class="flex justify-between">
              <UITextLgMedium class="text-gray-900 mr-2"
                >{{ t('common.useFunnelAI') }}
                <UITag
                  type="warning"
                  :closable="false"
                  size="small"
                  :round="true"
                  groupPosition="left"
                  :bordered="true"
                >
                  <template #icon><Star06Icon class="w-4 h-4" /></template>
                  {{ t('common.beta') }}
                </UITag>
              </UITextLgMedium>
              <UIRadio
                id="form"
                :checked="selectedCard === 'ai'"
                name="card"
                @change="selectedCard = 'ai'"
              />
            </div>
            <UITextSmNormal class="text-gray-500">{{
              t('common.createUsingAiDescription')
            }}</UITextSmNormal>
          </template>
          <img
            src="../../assets/img/funnelai.png"
            :alt="t('common.funnelAiIllustrationAlt')"
          />
        </UICard>
        <UICard
          v-if="showTemplateLibraryLink"
          id="create-template-library-card"
          @click="onSelectType('templateLibrary')"
          :class="[
            selectedCard === 'templateLibrary'
              ? 'border-2 border-blue-500'
              : '',
          ]"
          class="w-full cursor-pointer"
        >
          <template #header>
            <div class="flex justify-between">
              <UITextLgMedium class="text-gray-900">{{
                t('common.templateLibraryHeadline')
              }}</UITextLgMedium>
              <UIRadio
                id="templateLibrary"
                :checked="selectedCard === 'templateLibrary'"
                name="card"
                @change="selectedCard = 'templateLibrary'"
              />
            </div>
            <UITextSmNormal class="text-gray-500">{{
              t(`${type}.templateLibraryDescription`)
            }}</UITextSmNormal>
          </template>
          <img
            src="../../assets/img/templates.png"
            :alt="t('common.templatesIllustrationAlt')"
          />
        </UICard>
      </div>
    </UIModalContent>
    <template #footer>
      <UIModalFooter
        :positiveText="
          selectedCard === 'templateLibrary' || selectedCard === 'ai'
            ? t('common.continue')
            : t('common.create')
        "
        :negativeText="t('common.cancel')"
        @positive-click="saveFunnel"
        @negative-click="hideModal"
        :loading="processing"
        :disabled="processing"
        id="modal-footer"
        type="primary"
      >
      </UIModalFooter>
    </template>
  </UIModal>
  <CreateStorePagesProgressModal v-model:show-modal="showStoreCreateModal" />
</template>

<style scoped>
/* The vertical divider type in GHL-UI is experiencing a height bug where the height is fixed at 1px. */
.n-divider.n-divider--vertical {
  height: unset;
}

#create-scratch-stores-card .hl-card-content {
  position: relative;
}
</style>
