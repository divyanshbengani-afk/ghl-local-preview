<script lang="ts" setup>
import { useFunnelPagesHelper } from '@/composition/useFunnelPagesHelper'
import { validateReservedPath } from '@/helper/utils'
import { useVueI18n } from '@/plugin/vue-i18n'
import { Funnel, Step } from '@/service/FunnelService'
import {
  AlertCircleIcon,
  CheckDone01Icon,
  HelpCircleIcon,
} from '@gohighlevel/ghl-icons/24/outline'
import {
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
import { computed, inject, onMounted, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
const props = defineProps<{
  show: boolean
  domainId: string
  pageToEdit: Step
  funnelIsWebsite: boolean
  currentStep: Step
  funnel: Funnel
}>()

const t = useVueI18n()

const {
  editingPage,
  updateFunnelPage,
  checkIfUserIsSettingFunnelPathAsRoot,
  updateFunnelStep,
  getPublicStoreProducts,
} = useFunnelPagesHelper()

const emitter = inject<any>('emitter')
const router = useRouter()

const pageName = ref<string>(props.pageToEdit?.name)
const pageUrl = ref<string>(props.pageToEdit?.url)
const selectedProducts = ref<string[]>([])
const isLoadingProducts = ref(false)
const isLoadingSelectedProducts = ref(false)
const storeProductsList = ref([])
const productsPage = ref(1)
const productsLimit = ref(100)
const hasMoreProducts = ref(true)
const searchQuery = ref('')
const searchTimeout = ref<ReturnType<typeof setTimeout> | null>(null)
const locationId = ref(unwrapValue(router?.currentRoute)?.params?.location_id)

const disable = computed((): boolean => {
  return (
    editingPage.value ||
    !formValue.value.pageName ||
    !formValue.value.pageUrl ||
    (isCustomProductPage.value && !selectedProducts.value?.length)
  )
})

const isCustomProductPage = computed(() => {
  return props.currentStep?.key === 'store-custom-product-detail' || false
})
const formRef = ref<{ getForm: () => FormInst } | null>()
const formValue = ref({
  pageName: props.pageToEdit?.name || '',
  pageUrl: props.pageToEdit?.url || '',
})

const rules = computed<FormRules>(() => ({
  pageName: {
    required: true,
    trigger: ['input', 'blur'],
    validator(_, value) {
      if (!value?.trim()) {
        return new Error(t('common.name'))
      }
      return true
    },
  },
  pageUrl: {
    required: true,
    trigger: ['input', 'blur'],
    async asyncValidator(_, value) {
      try {
        await validateReservedPath(value, t)
        return Promise.resolve(value)
      } catch (error) {
        return Promise.reject(error)
      }
    },
  },
}))

const updatePage = async () => {
  try {
    await formRef.value?.getForm()?.validate()

    const updates = {
      name: formValue.value.pageName.trim(),
      url: decodeURIComponent(formValue.value.pageUrl.trim()),
    }

    if (checkIfUserIsSettingFunnelPathAsRoot(updates.url)) return

    editingPage.value = true
    if (props.funnelIsWebsite) {
      const stepUpdates = {
        ...updates,
        stepId: props.pageToEdit.stepId,
        domainId: props.domainId,
      }
      if (props.funnel.isStoreActive && isCustomProductPage.value) {
        stepUpdates.products = selectedProducts.value
        stepUpdates.funnel = props.funnel
      }
      await updateFunnelStep(stepUpdates)
      return
    }
    await updateFunnelPage(
      updates,
      props.pageToEdit,
      props.domainId,
      props.funnelIsWebsite
    )
  } catch (error) {
    console.error('Form validation failed:', error)
  }
  if (checkIfUserIsSettingFunnelPathAsRoot(updates.url)) return
  editingPage.value = true
  if (props.funnel.isStoreActive && isCustomProductPage.value) {
    updates.products = selectedProducts.value
  }
  if (props.funnelIsWebsite) {
    updates.stepId = props.pageToEdit.stepId
    updates.domainId = props.domainId
    await updateFunnelStep({ ...updates, funnel: props.funnel })
    return
  }
  await updateFunnelPage(
    updates,
    props.pageToEdit,
    props.domainId,
    props.funnelIsWebsite
  )
}

const isStorePage = computed(() => {
  if (props.pageToEdit?.templateType === 'store') return true
  return false
})

const onChangeProduct = (value: any) => {
  selectedProducts.value = value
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

const getStoreProductsList = async () => {
  await loadProducts(true, searchQuery.value)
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

const loadProductsAndSetSelected = async () => {
  isLoadingSelectedProducts.value = true
  selectedProducts.value = []
  searchQuery.value = ''

  await loadProducts(true, '')

  const currentStepProducts = props.currentStep?.products || []
  if (currentStepProducts.length > 0) {
    const currentOptionIds = new Set(storeProductsList.value.map(p => p.value))
    const missingProductIds = currentStepProducts.filter(
      id => !currentOptionIds.has(id)
    )

    if (missingProductIds.length > 0) {
      try {
        const missingProductsData = await getPublicStoreProducts({
          locationId: locationId.value,
          storeId: props.funnel._id,
          limit: missingProductIds.length,
          offset: 0,
          sortOrder: 'desc',
          sortField: 'updatedAt',
          prioritizeAvailable: false,
          productIds: missingProductIds,
        })

        const missingProducts = missingProductsData.map(product => ({
          label: product.name,
          value: product._id,
        }))

        storeProductsList.value = [
          ...missingProducts,
          ...storeProductsList.value,
        ]
      } catch (error) {
        console.error('Error fetching missing selected products:', error)
      }
    }
  }

  selectedProducts.value = currentStepProducts
  isLoadingSelectedProducts.value = false
}

onMounted(async () => {
  if (props.funnel) {
    await loadProductsAndSetSelected()
  }
})

watch(
  () => props.show,
  newValue => {
    if (!newValue) {
      formValue.value.pageName = props.pageToEdit?.name || ''
      formValue.value.pageUrl = props.pageToEdit?.url || ''
      editingPage.value = false
    }
  }
)

watch(
  () => props.pageToEdit?.url,
  newValue => {
    formValue.value.pageUrl = newValue || ''
  }
)

watch(
  () => props.pageToEdit?.name,
  newValue => {
    formValue.value.pageName = newValue || ''
  }
)

watch(
  () => props.currentStep,
  async newValue => {
    if (props.funnel?.isStoreActive) {
      await loadProductsAndSetSelected()
    } else {
      selectedProducts.value = newValue?.products || []
    }
  }
)

watch(
  () => props.funnel,
  async newValue => {
    if (newValue) {
      await loadProductsAndSetSelected()
    }
  }
)
</script>

<template>
  <UIModal :show="show" id="edit-page">
    <template #header>
      <UIModalHeader
        id="edit-page-header"
        type="primary"
        :title="t('common.editPage')"
        :icon="CheckDone01Icon"
        @close="emitter.emit('toggleEditPageModal', false)"
      >
      </UIModalHeader>
    </template>
    <UIModalContent>
      <UIForm
        id="edit-page-form"
        ref="formRef"
        :rules="rules"
        :model="formValue"
      >
        <UIFormItem :label="t('common.name')" path="pageName">
          <div class="flex flex-col gap-1 w-full">
            <UIInput
              id="page-name"
              v-model="formValue.pageName"
              :disabled="isStorePage && !isCustomProductPage"
            />
          </div>
        </UIFormItem>
        <UIFormItem
          :label="t('common.path')"
          path="pageUrl"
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
            <span class="hl_beta_tag1 ml-2">{{ t('common.beta') }}</span>
          </div>
          <UIInput id="page-url" v-model="formValue.pageUrl" />
        </UIFormItem>
        <div
          class="flex items-center gap-2 py-[12px]"
          v-if="funnel?.isStoreActive && isCustomProductPage"
        >
          <UISwitch
            id="create-custom-product-page"
            v-model:value="isCustomProductPage"
            size="small"
            disabled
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
          v-if="funnel?.isStoreActive && isCustomProductPage"
          id="select-product"
          :placeholder="t('common.searchToAddProducts')"
          v-model:value="selectedProducts"
          :loading="isLoadingProducts || isLoadingSelectedProducts"
          multiple
          :options="storeProductsList"
          filterable
          remote
          :size="'medium'"
          :reset-menu-on-options-change="false"
          @update:value="onChangeProduct"
          @scroll="handleProductsScroll"
          @search="handleSearch"
        />
      </UIForm>
    </UIModalContent>
    <template #footer>
      <UIModalFooter
        :positive-text="t('common.updatePage')"
        :negativeText="t('common.cancel')"
        :disabled="disable"
        :loading="editingPage"
        @positive-click="updatePage"
        @negative-click="emitter.emit('toggleEditPageModal', false)"
        id="modal-footer"
        type="primary"
      >
      </UIModalFooter>
    </template>
  </UIModal>
</template>
