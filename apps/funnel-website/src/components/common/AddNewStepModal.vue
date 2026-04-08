<script lang="ts" setup>
import { useFunnelPagesHelper } from '@/composition/useFunnelPagesHelper'
import { FUNNEL_PAGE_TYPES } from '@/helper/const'
import { validateReservedPath } from '@/helper/utils'
import { useVueI18n } from '@/plugin/vue-i18n'
import { Funnel, FunnelServices } from '@/service/FunnelService'
import { FUNNEL_TYPE, FunnelStep } from '@/types/Funnel'
import {
  AlertCircleIcon,
  HelpCircleIcon,
} from '@gohighlevel/ghl-icons/24/outline'
import {
  UICheckbox,
  UIForm,
  UIFormItem,
  UIInput,
  UIModal,
  UIModalContent,
  UIModalFooter,
  UIModalHeader,
  UISelect,
  UISwitch,
  UITextSmMedium,
  UITextXsRegular,
  UITooltip,
} from '@gohighlevel/ghl-ui'
import { unwrapValue } from '@platform-ui/vue-compat-utils'
import { FormInst, FormRules } from 'naive-ui/es/form'
import { computed, h, inject, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
const props = defineProps<{
  show: boolean
  funnelIsWebsite: boolean
  domainId: string
  funnel: Funnel
}>()

const { addNewStep, getPublicStoreProducts } = useFunnelPagesHelper()

const t = useVueI18n()

const store = inject<any>('store')
const router = useRouter()
const emitter = inject<any>('emitter')

const user = store?.state?.user?.user

const locationId = ref(unwrapValue(router?.currentRoute)?.params?.location_id)
const formRef = ref<{ getForm: () => FormInst } | null>()
const cfUrl = ref('')
const hasInvalidError = ref(false)
const hasHTTPError = ref(false)
const acceptTermsToImportFunnel = ref(false)
const selectedPageType = ref(FUNNEL_PAGE_TYPES[0].id)
const addingNewStep = ref(false)
const isCreateCustomProductPage = ref(false)
const selectedProducts = ref([])
const isLoadingProducts = ref(false)
const storeProductsList = ref([])
const productsPage = ref(1)
const productsLimit = ref(100)
const hasMoreProducts = ref(true)
const searchQuery = ref('')
const searchTimeout = ref<ReturnType<typeof setTimeout> | null>(null)

const formValue = ref<{ stepName: string; stepUrl: string }>({
  stepName: '',
  stepUrl: '',
})

const positiveText = computed(() => {
  return props.funnelIsWebsite
    ? `${t('website.createNewPage')}`
    : `${t('funnel.createNewStep')}`
})

const title = computed(() => {
  if (props.funnel.type === FUNNEL_TYPE.WEBINAR) return t('webinar.newPage')
  if (props.funnel.type == FUNNEL_TYPE.WEBSITE) {
    if (props.funnel.isStoreActive) return t('store.newPage')
    return t('website.newPage')
  }
  return t('funnel.newStep')
})

const allowToImportFunnel = computed(() => {
  return user?.permissions?.funnels_enabled === true
})

const submitDisabled = computed((): boolean => {
  return (
    !formValue.value.stepName.trim() ||
    !selectedPageType.value ||
    addingNewStep.value ||
    (cfUrl.value !== '' && !acceptTermsToImportFunnel.value) ||
    (isCreateCustomProductPage.value && !selectedProducts.value?.length)
  )
})

const loadProducts = async (reset = false, search = '') => {
  if (!hasMoreProducts.value && !reset) return

  isLoadingProducts.value = true

  if (reset) {
    productsPage.value = 1
    storeProductsList.value = []
    hasMoreProducts.value = true
  }

  try {
    const params = {
      locationId: locationId.value,
      storeId: props.funnel._id,
      limit: productsLimit.value,
      offset: (productsPage.value - 1) * productsLimit.value,
      sortOrder: 'desc',
      sortField: 'updatedAt',
      prioritizeAvailable: false,
    }

    if (search.trim()) {
      params.q = search.trim()
    }

    const products = await getPublicStoreProducts(params)

    const mappedProducts = products.map(product => ({
      label: product.name,
      value: product._id,
    }))

    if (reset) {
      storeProductsList.value = mappedProducts
    } else {
      storeProductsList.value.push(...mappedProducts)
    }

    hasMoreProducts.value = products.length === productsLimit.value
  } catch (error) {
    console.error('Error loading products:', error)
  } finally {
    isLoadingProducts.value = false
  }
}

const handleProductsScroll = async (e: Event) => {
  const currentTarget = e.currentTarget as HTMLElement
  if (
    currentTarget.scrollTop + currentTarget.offsetHeight >=
      currentTarget.scrollHeight - 10 &&
    hasMoreProducts.value &&
    !isLoadingProducts.value
  ) {
    productsPage.value += 1
    await loadProducts(false, searchQuery.value)
  }
}

const handleSearch = (query: string) => {
  searchQuery.value = query

  if (searchTimeout.value) {
    clearTimeout(searchTimeout.value)
  }

  searchTimeout.value = setTimeout(async () => {
    await loadProducts(true, query)
  }, 300)
}

const onToggleCreateCustomPage = async () => {
  searchQuery.value = ''
  await loadProducts(true, '')
}

const pageUrlTooltip = {
  text: () => h('b', t('common.pathForThisPage')),
}

const clickFunnelTooltip = {
  text: () => h('b', t('common.clickFunnelInfo')),
}

const lowerCaseStepPaths = () => {
  formValue.value.stepUrl = formValue.value.stepUrl
    ? formValue.value.stepUrl.toLowerCase()
    : ''
}

const addStep = async () => {
  await formRef.value?.getForm()?.validate()

  hasInvalidError.value = false
  hasHTTPError.value = false
  addingNewStep.value = true
  const newStepDetails = {
    name: formValue.value.stepName,
    url: decodeURIComponent(formValue.value.stepUrl.trim()),
    cfUrl: cfUrl.value,
    type: selectedPageType.value,
    html: null,
    cfDownloadUrl: undefined as string | undefined,
  } as unknown as FunnelStep

  if (
    props.funnel.isStoreActive &&
    isCreateCustomProductPage.value &&
    selectedProducts.value.length > 0
  ) {
    newStepDetails.products = selectedProducts.value
    newStepDetails.key = 'store-custom-product-detail'
  }

  try {
    if (cfUrl.value) {
      if (cfUrl.value.indexOf('http:') === 0) {
        hasHTTPError.value = true
        addingNewStep.value = false
        await formRef.value.getForm().validate()
        return
      }
      const response = await FunnelServices.getCfDownloadUrl(
        locationId.value,
        cfUrl.value
      )
      newStepDetails.cfDownloadUrl = (response.data as any).cfDownloadUrl
    }
    await addNewStep(
      { ...newStepDetails, domainId: props.domainId },
      props.funnelIsWebsite,
      props.funnel
    )
  } catch (err) {
    console.error(err)
    hasInvalidError.value = true
    addingNewStep.value = false
    await formRef.value.getForm().validate()
  }
}

const rules = computed<FormRules>(() => ({
  stepName: {
    required: true,
    trigger: ['input', 'blur'],
    validator(_, value) {
      if (!value?.trim()) {
        return new Error(t('common.inputName'))
      }
      return true
    },
  },
  stepUrl: {
    required: false,
    async asyncValidator(_, value) {
      if (!value?.trim()) {
        return Promise.resolve()
      }
      try {
        await validateReservedPath(value, t)
        return Promise.resolve()
      } catch (error) {
        return Promise.reject(error)
      }
    },
    trigger: ['input', 'blur'],
  },
  cfUrl: {
    required: false,
    validator() {
      if (hasInvalidError.value)
        return new Error(t('common.enterValidClickFunnelUrl'))

      if (hasHTTPError.value) return new Error(t('common.enterValidHttpUrl'))
      return true
    },
    trigger: ['input', 'blur'],
  },
}))

const onChangeProduct = (value: any) => {
  selectedProducts.value = value
}

watch(
  () => props.show,
  newValue => {
    if (!newValue) {
      formValue.value.stepName = ''
      formValue.value.stepUrl = ''
      cfUrl.value = ''
      addingNewStep.value = false
      acceptTermsToImportFunnel.value = false
      selectedProducts.value = []
      isCreateCustomProductPage.value = false
      searchQuery.value = ''
      if (searchTimeout.value) {
        clearTimeout(searchTimeout.value)
      }
    }
  }
)

watch(
  () => isCreateCustomProductPage.value,
  async newValue => {
    if (newValue) {
      onToggleCreateCustomPage()
    }
  }
)
</script>
<template>
  <UIModal :show="show" id="create-new-step">
    <template #header>
      <UIModalHeader
        id="create-new-step-header"
        type="primary"
        :title="title"
        @close="emitter.emit('toggleAddPageModal', false)"
      >
      </UIModalHeader>
    </template>
    <UIModalContent class="pt-0">
      <UIForm
        id="new-step-form"
        :rules="rules"
        class="mt-3"
        ref="formRef"
        :model="formValue"
      >
        <UIFormItem :label="t('common.nameForPage')" path="stepName">
          <UIInput
            id="page-name"
            v-model="formValue.stepName"
            :placeholder="t('common.nameForPage')"
        /></UIFormItem>
        <UIFormItem
          :label="t('common.path')"
          path="stepUrl"
          class="url-input-container"
        >
          <div class="flex items-center mb-2" style="margin-left: 2px">
            <UITextXsRegular>
              {{ t('common.multiPathBetaInfo') }}
            </UITextXsRegular>
            <a
              href="https://help.leadconnectorhq.com/support/solutions/articles/155000005651-nested-url-paths-support-guide"
              target="_blank"
              class="ml-2"
              :aria-label="t('common.learnMoreNestedPaths')"
            >
              <HelpCircleIcon class="w-4 h-4 text-gray-500" />
            </a>
            <span class="ml-2 hl_beta_tag1">{{ t('common.beta') }}</span>
          </div>
          <UIInput
            id="page-url"
            v-model="formValue.stepUrl"
            :placeholder="t('common.path')"
            @input="lowerCaseStepPaths"
          />
        </UIFormItem>

        <UIFormItem
          v-if="allowToImportFunnel"
          :label="t('common.importFromClickFunnel')"
          :tooltip="clickFunnelTooltip"
          path="cfUrl"
        >
          <span class="hl_beta_tag">{{ t('common.beta') }}</span>
          <UIInput
            id="click-funnel"
            v-model="cfUrl"
            :placeholder="t('common.clickFunnelsUrl')"
        /></UIFormItem>
        <div
          class="flex items-center gap-2 pb-[12px]"
          v-if="funnel.isStoreActive"
        >
          <UISwitch
            id="create-custom-product-page"
            v-model:value="isCreateCustomProductPage"
            size="small"
          />
          <UITextSmMedium class="font-normal">
            {{ t('common.createCustomProductPage') }}
          </UITextSmMedium>
          <UITooltip
            id="create-custom-product-page-tooltip"
            class="font-medium text-center w-[331px]"
          >
            <template #trigger> <AlertCircleIcon class="w-5 h-5" /> </template>
            {{ t('store.createCustomProductPageTooltip') }}
          </UITooltip>
        </div>
        <UISelect
          v-if="funnel?.isStoreActive && isCreateCustomProductPage"
          id="select-product"
          :placeholder="t('common.searchToAddProducts')"
          v-model:value="selectedProducts"
          :loading="isLoadingProducts"
          multiple
          :options="storeProductsList"
          filterable
          remote
          :size="'medium'"
          class="mb-2"
          :reset-menu-on-options-change="false"
          @update:value="onChangeProduct"
          @scroll="handleProductsScroll"
          @search="handleSearch"
        />
        <UICheckbox
          v-if="cfUrl && allowToImportFunnel"
          :checked="acceptTermsToImportFunnel"
          id="accept-terms-for-import"
          @update:checked="e => (acceptTermsToImportFunnel = e)"
          >{{ t('common.clickFunnelTerms') }}</UICheckbox
        >
      </UIForm>
    </UIModalContent>
    <template #footer>
      <UIModalFooter
        :positive-text="positiveText"
        :negativeText="t('common.cancel')"
        :loading="addingNewStep"
        :disabled="submitDisabled"
        @positive-click="addStep"
        @negative-click="emitter.emit('toggleAddPageModal', false)"
        id="modal-footer"
        type="primary"
      >
      </UIModalFooter>
    </template>
  </UIModal>
</template>
<style>
.hl_beta_tag {
  position: absolute;
  right: -13px;
  top: 7px;
  display: block;
  padding: 0 4px;
  line-height: 11px;
  font-size: 0.6rem;
  margin: -30px 115px 0 0px;
  border: 1px solid #af8205;
  border-radius: 3px;
  background: #ffbc00;
  color: #0c2d3f;
}
.hl_beta_tag1 {
  display: block;
  padding: 0 4px;
  line-height: 11px;
  font-size: 0.6rem;
  border: 1px solid #af8205;
  border-radius: 3px;
  background: #ffbc00;
  color: #0c2d3f;
}

.url-input-container .n-form-item-blank {
  display: block;
}
</style>
