<script name="FunnelWebsiteTable" setup lang="ts">
import { useFunnelHelper } from '@/composition/useFunnelHelper'
import { useVueI18n } from '@/plugin/vue-i18n'
import { FunnelAIServices } from '@/service/FunnelAIService'
import { PaymentServices } from '@/service/PaymentService'
import { StoresServices } from '@/service/StoresService'
import { FUNNEL_TYPE } from '@/types'
import {
  CheckCircleIcon,
  ClockIcon,
  Dotpoints01Icon,
  Filter02Icon,
  FolderIcon,
  FolderPlusIcon,
  PhoneCall01Icon,
  PlusIcon,
  SwitchVertical01Icon,
} from '@gohighlevel/ghl-icons/24/outline'
import {
  UIBreadcrumb,
  UIBreadcrumbItem,
  UIButton,
  UIButtonGroup,
  UIEmpty,
  UIHeader,
  UITable,
  UITag,
  UITextSmMedium,
  UITooltip,
} from '@gohighlevel/ghl-ui'
import { useAdvancedFilter } from '@/composition/useAdvancedFilter'
import { unwrapValue } from '@platform-ui/vue-compat-utils'
import { truncate } from 'lodash'
import { computed, inject, onBeforeMount, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AdvancedFilterPanel from '../common/AdvancedFilterPanel.vue'
import PerformancePeriodSelector from '../common/PerformancePeriodSelector.vue'
import FunnelAIModal from './FunnelAIModal.vue'
import FunnelWebinarCreateModal from './FunnelWebinarCreateModal.vue'
import FunnelWebinarEdit from './FunnelWebinarEdit.vue'
import FunnelWebsiteCloneModal from './FunnelWebsiteCloneModal.vue'
import FunnelWebsiteCreateModal from './FunnelWebsiteCreateModal.vue'
import FunnelWebsiteDeleteModal from './FunnelWebsiteDeleteModal.vue'
import FunnelWebsiteFolderModal from './FunnelWebsiteFolderModal.vue'
import FunnelWebsiteMoveFolderModal from './FunnelWebsiteMoveFolderModal.vue'
import FunnelWebsiteShareModal from './FunnelWebsiteShareModal.vue'
import StoresOnboardingHeaderBar from './StoresOnboardingHeaderBar.vue'
import StoresOnboardingModal from './StoresOnboardingModal.vue'
import StoresOnboardingSteps from './StoresOnboardingSteps.vue'
const props = withDefaults(
  defineProps<{
    type: FUNNEL_TYPE
    isFunnelAICopilotEnabled?: boolean
  }>(),
  {
    isFunnelAICopilotEnabled: false,
  }
)

const route = useRoute()
const store = inject<any>('store')
const user = inject<any>('user')
const showCreateForm = ref(false)
const bus = inject<any>('emitter')
const t = useVueI18n()
const showFunnelAI = ref(false)
const router = useRouter()
const locationId = ref(unwrapValue(router?.currentRoute)?.params?.location_id)
const companyId = ref(store?.state?.company?.company?.id ?? '')
const createStoreHelperDoc =
  'https://help.leadconnectorhq.com/support/solutions/articles/155000004535-how-to-set-up-an-e-commerce-online-store'

const showFunnelAIModal = ref(false)
const showStoresOnboardingSteps = ref(false)
const storeSetupData = ref()
const onBoardingDetails = ref({
  progress: 0,
  stepsCompleted: 0,
  stepsCount: 0,
})
const onBoardingProcessing = ref(true)
const isShowStoreOnBoardingStatusBtn = ref(false)
const isShowStoresOnboardingModal = ref(false)
const transactions = ref([])

// Default values
const storesOnboardingStatus = ref({
  modalShown: true,
  bannerHidden: true,
})

// To show or hide the onboarding status button
const showStoreOnBoardingStatusBtn = computed(() => {
  return (
    !loading.value &&
    props.type === FUNNEL_TYPE.STORE &&
    isShowStoreOnBoardingStatusBtn.value
  )
})

// To check if all steps are completed
const isAllStepsCompleted = computed(() => {
  return (
    onBoardingDetails.value.stepsCompleted ===
    onBoardingDetails.value.stepsCount
  )
})

// Base computed for common book-a-call conditions
const baseBookACallConditions = computed(() => {
  return (
    !loading.value &&
    user?.type === 'agency' &&
    user?.role === 'admin' &&
    (!storeSetupData.value?.onboardingCompletedAt ||
      !storeSetupData.value?.stores ||
      transactions.value.length <= 0)
  )
})

const isShowBookACallButton = computed(() => {
  return (
    baseBookACallConditions.value && storesOnboardingStatus.value.bannerHidden
  )
})

const isShowBookACallIconButton = computed(() => {
  return (
    baseBookACallConditions.value && !storesOnboardingStatus.value.bannerHidden
  )
})

// To update the onboarding progress
const updateOnBoardingProgress = async (value: any) => {
  onBoardingDetails.value = value
  onBoardingProcessing.value = false

  if (isAllStepsCompleted.value) {
    if (!storeSetupData.value.onboardingCompletedAt) {
      isShowStoreOnBoardingStatusBtn.value = true
      await StoresServices.updateStoreSetupStatus({
        altId: locationId.value,
        altType: 'location',
        onboardingCompletedAt: Date.now(),
      })

      localStorage.setItem(
        `stores-onboarding-status-${locationId.value}`,
        JSON.stringify({
          ...storesOnboardingStatus.value,
          bannerHidden: true,
        })
      )
    } else {
      // To hide the onboarding status button after 3 days
      if (storeSetupData.value.onboardingCompletedAt) {
        const threeDaysInMilliseconds = 259200000
        const timeElapsed =
          Date.now() - Date.parse(storeSetupData.value.onboardingCompletedAt)
        if (timeElapsed >= threeDaysInMilliseconds) {
          isShowStoreOnBoardingStatusBtn.value = false
        }
      }
    }
  } else if (storesOnboardingStatus.value.bannerHidden) {
    isShowStoreOnBoardingStatusBtn.value = true
  }
}

onMounted(async () => {
  if (props.type === FUNNEL_TYPE.STORE) {
    const { data } = await StoresServices.getStoreStatus({
      altId: locationId.value,
      altType: 'location',
    })
    storeSetupData.value = data.data

    const { data: transactionsData } = await PaymentServices.getTransactions({
      altId: locationId.value,
      altType: 'location',
      limit: 10,
      offset: 0,
      // Get transactions for last 15 days
      startDate: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000)
        .toISOString()
        .split('T')[0],
      endDate: new Date().toISOString().split('T')[0],
    })
    transactions.value = transactionsData.data

    let status = localStorage.getItem(
      `stores-onboarding-status-${locationId.value}`
    ) as any
    status = status
      ? JSON.parse(status)
      : {
          ...storesOnboardingStatus.value,
          modalShown: false,
          bannerHidden: isAllStepsCompleted.value,
        }
    // If onboarding is completed, hide the banner and setup completed button if 3 days have passed
    if (storeSetupData.value.onboardingCompletedAt) {
      const threeDaysInMilliseconds = 259200000
      onHideStoreOnboardingBanner()
      const timeElapsed =
        Date.now() - Date.parse(storeSetupData.value.onboardingCompletedAt)
      if (timeElapsed >= threeDaysInMilliseconds) {
        isShowStoreOnBoardingStatusBtn.value = false
      }
    } else if (storeSetupData.value.stores) {
      // If there is atleast one store is created, show the onboarding modal
      isShowStoresOnboardingModal.value = false
      storesOnboardingStatus.value.bannerHidden = status?.bannerHidden
      localStorage.setItem(
        `stores-onboarding-status-${locationId.value}`,
        JSON.stringify({
          ...storesOnboardingStatus.value,
          modalShown: true,
          bannerHidden: status?.bannerHidden,
        })
      )
    } else {
      storesOnboardingStatus.value = status
        ? status
        : {
            ...storesOnboardingStatus.value,
            modalShown: false,
          }
      isShowStoresOnboardingModal.value =
        !storesOnboardingStatus.value.modalShown
    }
    isShowStoreOnBoardingStatusBtn.value =
      !isAllStepsCompleted.value && status?.bannerHidden
  }
  checkFunnelAIEnabled()
})

const checkFunnelAIEnabled = async () => {
  try {
    const billingConfig = await FunnelAIServices.checkForResellingBillingPlan(
      locationId.value,
      'LOCATION',
      companyId.value
    )

    if (
      billingConfig?.data?.data?.[0]?.config?.optIn &&
      billingConfig?.data?.data?.[0]?.productAvailability
    ) {
      showFunnelAI.value = true
    }
  } catch (error) {
    console.error('Error checking for reselling billing plan', error)
  }
}

const {
  fetchData,
  funnelAI: { redirectToFunnelAIBuilder, isCreatingFunnelAI },
  emptyState: { title, description, onClickHome },
  pagination: { totalPages, page, clearSearch, loading, onPageChange },
  search: { searchText, onUpdateText },
  table: { tableColumns, tableData },
  tabs: { defaultTab, onTabSwitch, parentId, selectedFolder },
  folder: {
    renameFolderDetails,
    showCreateFolderModal,
    moveFolderDetails,
    showMoveFolderModal,
    funnelFoldersData,
    navigateToFolder,
  },
  clone: { cloneFunnelDetails, showCloneFunnelModal },
  share: { showShareFunnelModal, shareFunnelDetails },
  delete: { showDeleteModal, deleteFunnelFolderDetails },
  templateLibrary: {
    fetchTemplateLibrarySettings,
    showTemplateLibraryLink,
    uploadTemplateDetails,
    showUploadTemplateModal,
  },
  webinar: { isEditWebinar, editFunnelDetails },
  sort: { sortKey, sortDir, sortOptions, setSortKey, perfPeriod },
} = useFunnelHelper(props.type)

// Advanced filter composable
const {
  isOpen: filterPanelOpen,
  activeFilters,
  builderState,
  conditionOptions,
  canAddFilter,
  activeFilterCount,
  filterTypeOptions,
  togglePanel: toggleFilterPanel,
  onFilterTypeChange,
  onFilterConditionChange,
  onFilterValueChange,
  addFilter,
  removeFilter,
  clearAllFilters,
} = useAdvancedFilter()

// Sort dropdown UI state
const showSortMenu = ref(false)
const toggleSortMenu = () => { showSortMenu.value = !showSortMenu.value }
const selectSort = (key: typeof sortKey.value) => {
  setSortKey(key)
  showSortMenu.value = false
}

watch(showUploadTemplateModal, value => {
  let type = ''
  if (props.type === FUNNEL_TYPE.FUNNEL) {
    type = 'funnels'
  } else if (props.type === FUNNEL_TYPE.STORE) {
    type = 'stores'
  } else if (props.type === FUNNEL_TYPE.WEBINAR) {
    type = 'webinars'
  } else {
    type = 'websites'
  }
  if (value) {
    bus.emit('showCreateTemplateModal', {
      templateId: uploadTemplateDetails.value._id,
      type: type,
      subProduct:
        uploadTemplateDetails?.value?.webinarProperties?.webinarType === 'live'
          ? 'live'
          : 'onDemand',
    })
    showUploadTemplateModal.value = false
  }
})

const openLearnMore = () => {
  window.open(createStoreHelperDoc, '_blank')
}

const onHideStoreOnboardingBanner = () => {
  isShowStoreOnBoardingStatusBtn.value = true
  storesOnboardingStatus.value.bannerHidden = true
  storesOnboardingStatus.value.modalShown = true

  localStorage.setItem(
    `stores-onboarding-status-${locationId.value}`,
    JSON.stringify({
      ...storesOnboardingStatus.value,
      bannerHidden: true,
    })
  )
}

const onClickStartOnboarding = () => {
  isShowStoresOnboardingModal.value = false
  showStoresOnboardingSteps.value = true
  storesOnboardingStatus.value.bannerHidden = isAllStepsCompleted.value

  localStorage.setItem(
    `stores-onboarding-status-${locationId.value}`,
    JSON.stringify({
      ...storesOnboardingStatus.value,
      modalShown: true,
      bannerHidden: isAllStepsCompleted.value,
    })
  )
}

const onBookACall = () => {
  window.open('https://speakwith.us/ecommerce-stores', '_blank')
}

onBeforeMount(async () => {
  defaultTab.value = route?.query?.recent ? 'recent' : 'list'
  parentId.value = route?.query?.folder
  await fetchData()
  await fetchTemplateLibrarySettings()
})

const headerConfig = {
  title: t(`${props.type}.title`),
  description: t(`${props.type}.descriptionHelp`),
  primaryText: t(`${props.type}.createLabel`),
  searchInputPlaceholder: t(`${props.type}.searchInput`),
}
</script>

<template>
  <div v-if="!isEditWebinar">
    <UIHeader
      :id="`${props.type}-header`"
      :title="headerConfig.title"
      :description="headerConfig.description"
    >
      <template #extra>
        <div class="flex items-center gap-x-2">
          <!-- Performance period selector in header -->
          <PerformancePeriodSelector
            v-if="props.type === FUNNEL_TYPE.FUNNEL || props.type === FUNNEL_TYPE.WEBSITE"
            :model-value="perfPeriod"
            @update:model-value="(val) => (perfPeriod = val)"
          />
          <UIButton
            v-if="showStoreOnBoardingStatusBtn && !isAllStepsCompleted"
            id="store-oboarding-status-btn"
            :class="'!font-sans'"
            @click="showStoresOnboardingSteps = true"
          >
            {{ t('storesOnboarding.headerBar.completeStoreSetup') }}
          </UIButton>
          <UIButton
            v-if="showStoreOnBoardingStatusBtn && isAllStepsCompleted"
            id="store-setup-completed-btn"
            type="default"
            :class="'!font-sans'"
            @click="showStoresOnboardingSteps = true"
          >
            {{ t('storesOnboarding.headerBar.setupCompleted') }}
            <CheckCircleIcon
              class="w-5 h-5 ml-2 text-green-500"
            ></CheckCircleIcon>
          </UIButton>

          <UIButton
            id="create-folder-button"
            type="default"
            @click="showCreateFolderModal = true"
          >
            <FolderPlusIcon class="w-5 h-5 mr-1"></FolderPlusIcon>
            {{ t('common.createFolder') }}
          </UIButton>
          <UIButton
            v-if="
              (props.type === FUNNEL_TYPE.FUNNEL ||
                props.type === FUNNEL_TYPE.WEBSITE) &&
              props?.isFunnelAICopilotEnabled
            "
            :loading="isCreatingFunnelAI"
            id="create-funnel-ai-button"
            type="default"
            @click="redirectToFunnelAIBuilder"
          >
            <img
              src="../../assets/svg/AutoAwesome.svg"
              :alt="t('common.autoAwesomeIconAlt')"
              class="w-5 h-5 mr-2"
            />
            <span class="text-purple-600 font-semibold">
              {{ t('common.buildWithAI') }}
            </span>

            <UITag
              type="info"
              :closable="false"
              size="small"
              :round="true"
              :bordered="true"
              class="ml-2 bg-[#F4F3FF] text-[#5925DC]"
            >
              <div class="flex items-center">
                <img
                  src="../../assets/svg/Science.svg"
                  class="w-4 h-4"
                  :alt="t('common.scienceIconAlt')"
                />
                <span class="font-semibold">{{ t('common.beta') }}</span>
              </div>
            </UITag>
          </UIButton>
          <UIButton
            id="create-new-button"
            type="primary"
            @click="showCreateForm = true"
          >
            <PlusIcon class="w-5 h-5 mr-1"></PlusIcon>
            {{ headerConfig.primaryText }}
          </UIButton>
        </div>
      </template>

      <template #description-extra>
        <UIButton
          v-if="props.type === FUNNEL_TYPE.STORE"
          id="learn-more"
          :disabled="false"
          :loading="false"
          :text="true"
          :size="'medium'"
          :class="'!font-sans'"
          @click="openLearnMore"
        >
          {{ t('common.learnMore') }}
        </UIButton>
      </template>
    </UIHeader>
    <StoresOnboardingHeaderBar
      v-if="
        !loading &&
        props.type === FUNNEL_TYPE.STORE &&
        !storesOnboardingStatus.bannerHidden &&
        onBoardingDetails.stepsCompleted !== onBoardingDetails.stepsCount
      "
      :onBoardingDetails="onBoardingDetails"
      :processing="onBoardingProcessing"
      :isShowBookACallIconButton="isShowBookACallIconButton"
      @showSteps="value => (showStoresOnboardingSteps = value)"
      @hideBanner="onHideStoreOnboardingBanner"
    />
    <!-- Advanced filter panel (above the table) -->
    <AdvancedFilterPanel
      v-if="props.type === FUNNEL_TYPE.FUNNEL || props.type === FUNNEL_TYPE.WEBSITE"
      :is-open="filterPanelOpen"
      :active-filters="activeFilters"
      :builder-state="builderState"
      :condition-options="conditionOptions"
      :can-add-filter="canAddFilter"
      :active-filter-count="activeFilterCount"
      :filter-type-options="filterTypeOptions"
      @toggle-panel="toggleFilterPanel"
      @type-change="onFilterTypeChange"
      @condition-change="onFilterConditionChange"
      @value-change="onFilterValueChange"
      @add-filter="addFilter"
      @remove-filter="removeFilter"
      @clear-all="clearAllFilters"
    />

    <UITable
      id="funnel-list"
      transparent
      :columns="tableColumns"
      :data="tableData"
      :pageCount="totalPages"
      :key="defaultTab"
      :page="page"
      :page-size="10"
      @update:page="onPageChange"
      :loading="loading"
      :searchText="searchText"
      @update:searchText="onUpdateText"
      :searchInputPlaceholder="headerConfig.searchInputPlaceholder"
    >
      <template #filter-right>
        <UITooltip
          v-if="isShowBookACallButton"
          trigger="hover"
          placement="left"
          class="w-[320px]"
        >
          <template #trigger>
            <UIButton
              :aria-label="t('common.bookACall')"
              id="bookACallButton"
              type="primary"
              @click="onBookACall"
            >
              <UITextSmMedium>
                {{ t('common.bookACall') }}
              </UITextSmMedium>
              <PhoneCall01Icon class="ml-2 w-5 h-5"></PhoneCall01Icon>
            </UIButton>
          </template>
          <div v-html="t('common.bookACallMainText')" />
        </UITooltip>

        <!-- Advanced filter trigger -->
        <div v-if="props.type === FUNNEL_TYPE.FUNNEL || props.type === FUNNEL_TYPE.WEBSITE" class="relative">
          <UIButton
            id="funnel-list-filter-btn"
            type="default"
            size="small"
            :class="filterPanelOpen || activeFilterCount > 0 ? '!border-blue-500 !text-blue-600' : ''"
            @click="toggleFilterPanel"
          >
            <Filter02Icon class="w-4 h-4 mr-1.5" />
            {{ t('advancedFilter.filterBtn') }}
            <span
              v-if="activeFilterCount > 0"
              class="ml-1.5 bg-blue-600 text-white text-[10px] font-bold rounded-full px-1.5 py-0.5 leading-none"
            >{{ activeFilterCount }}</span>
          </UIButton>
        </div>

        <!-- Sort dropdown -->
        <div v-if="props.type === FUNNEL_TYPE.FUNNEL || props.type === FUNNEL_TYPE.WEBSITE" class="relative">
          <UIButton
            id="funnel-list-sort-btn"
            type="default"
            size="small"
            @click="toggleSortMenu"
          >
            <SwitchVertical01Icon class="w-4 h-4 mr-1.5" />
            {{ t('advancedFilter.sortBy') }}
          </UIButton>
          <div
            v-if="showSortMenu"
            class="absolute right-0 top-full mt-1 bg-white border border-gray-200 rounded-xl shadow-lg z-50 min-w-[180px] py-1 overflow-hidden"
            @mouseleave="showSortMenu = false"
          >
            <button
              v-for="opt in sortOptions"
              :key="opt.value"
              class="w-full text-left flex items-center justify-between px-4 py-2 text-sm transition-colors"
              :class="sortKey === opt.value ? 'bg-blue-50 text-blue-700 font-medium' : 'text-gray-700 hover:bg-gray-50'"
              @click="selectSort(opt.value)"
            >
              {{ opt.label }}
              <span v-if="sortKey === opt.value" class="text-blue-500 text-xs ml-2">
                {{ sortDir === 'asc' ? '↑' : '↓' }}
              </span>
            </button>
          </div>
        </div>

        <UIButtonGroup>
          <UITooltip trigger="hover" placement="top">
            <template #trigger>
              <UIButton
                id="recentButton"
                @click="onTabSwitch('recent')"
                :active="defaultTab === 'recent'"
              >
                <ClockIcon class="w-5 h-5"></ClockIcon>
              </UIButton>
            </template>
            {{ t('common.recent') }}
          </UITooltip>
          <UITooltip trigger="hover" placement="top">
            <template #trigger>
              <UIButton
                id="ListButton"
                @click="onTabSwitch('list')"
                :active="defaultTab === 'list'"
              >
                <Dotpoints01Icon class="w-5 h-5"></Dotpoints01Icon>
              </UIButton>
            </template>
            {{ t('common.list') }}
          </UITooltip>
        </UIButtonGroup>
      </template>

      <template #breadcrumb>
        <!-- Recent tab: keep spacing intact -->
        <div v-if="defaultTab === 'recent'" style="height: 25.5px" />

        <!-- List tab with folders: show pill navigation -->
        <div
          v-else-if="defaultTab === 'list' && funnelFoldersData?.length"
          class="flex items-center gap-1.5 flex-wrap py-0.5"
        >
          <!-- "All" pill — always first -->
          <button
            class="flex items-center gap-1 px-3 py-1 text-xs font-medium rounded-full border transition-colors"
            :class="
              !route?.query?.folder
                ? 'bg-gray-900 text-white border-gray-900'
                : 'bg-white text-gray-500 border-gray-200 hover:border-gray-400 hover:text-gray-700'
            "
            @click="onClickHome"
          >
            {{ t('common.home') }}
          </button>

          <!-- One pill per folder -->
          <button
            v-for="folder in funnelFoldersData"
            :key="`folder-pill-${folder._id}`"
            class="flex items-center gap-1.5 px-3 py-1 text-xs font-medium rounded-full border transition-colors"
            :class="
              route?.query?.folder === folder._id
                ? 'bg-gray-900 text-white border-gray-900'
                : 'bg-white text-gray-500 border-gray-200 hover:border-gray-400 hover:text-gray-700'
            "
            @click="navigateToFolder(folder._id)"
          >
            <FolderIcon class="w-3 h-3 shrink-0" />
            {{ truncate(folder.name, { length: 22 }) }}
          </button>
        </div>

        <!-- List tab with no folders: original breadcrumb fallback -->
        <UIBreadcrumb v-else :separator="route?.query?.folder ? '/' : ''">
          <UIBreadcrumbItem>
            <div @click="onClickHome">{{ t('common.home') }}</div>
          </UIBreadcrumbItem>
          <UIBreadcrumbItem>{{
            truncate(selectedFolder?.name, { length: 30 })
          }}</UIBreadcrumbItem>
        </UIBreadcrumb>
      </template>
      <template #empty>
        <UIEmpty
          id="funnel-list-empty"
          :title="title"
          :description="description"
          :negativeText="searchText.length ? t('common.clearSearch') : ''"
          :positiveText="headerConfig.primaryText"
          @negativeClick="clearSearch"
          @positiveClick="showCreateForm = true"
          :positiveIcon="PlusIcon"
          class
        >
          <template #media v-if="props.type === FUNNEL_TYPE.WEBINAR">
            <div class="flex justify-center mb-2">
              <img
                src="../../assets/img/webinar/webinar_empty.png"
                :alt="t('common.emptyStateImageAlt')"
              />
            </div>
          </template>
        </UIEmpty>
      </template>
    </UITable>
  </div>
  <div v-if="isEditWebinar">
    <FunnelWebinarEdit
      :funnel="editFunnelDetails"
      @toggle-show="(value: boolean) => (isEditWebinar = value)"
      @success="fetchData"
    />
  </div>

  <FunnelWebsiteCreateModal
    v-if="props.type !== FUNNEL_TYPE.WEBINAR"
    @success="fetchData"
    v-model:show-modal="showCreateForm"
    :show-template-library-link="showTemplateLibraryLink"
    :showFunnelAI="showFunnelAI"
    :isFunnelAICopilotEnabled="props?.isFunnelAICopilotEnabled ?? false"
    :type="type"
    @createFunnelUsingAI="
      () => {
        showCreateForm = false
        showFunnelAIModal = true
      }
    "
  />
  <FunnelWebinarCreateModal
    v-if="props.type === FUNNEL_TYPE.WEBINAR"
    @success="fetchData"
    v-model:show-modal="showCreateForm"
    :show-template-library-link="showTemplateLibraryLink"
    :showFunnelAI="showFunnelAI"
    :type="type"
    @createFunnelUsingAI="
      () => {
        showCreateForm = false
        showFunnelAIModal = true
      }
    "
  />
  <FunnelWebsiteFolderModal
    @success="fetchData"
    v-model:show-modal="showCreateFolderModal"
    :funnel-details="renameFolderDetails"
    :type="type"
  />
  <FunnelWebsiteMoveFolderModal
    v-model:show-modal="showMoveFolderModal"
    :funnel-details="moveFolderDetails"
    :folder-data="funnelFoldersData"
    :type="type"
    @success="fetchData"
  />
  <FunnelWebsiteDeleteModal
    v-model:show-modal="showDeleteModal"
    :funnel-details="deleteFunnelFolderDetails"
    :type="type"
    @success="fetchData"
  />

  <FunnelWebsiteCloneModal
    @success="fetchData"
    v-model:show-modal="showCloneFunnelModal"
    :funnel-details="cloneFunnelDetails"
  />
  <FunnelWebsiteShareModal
    v-model:show-modal="showShareFunnelModal"
    :funnel-details="shareFunnelDetails"
  />
  <FunnelAIModal
    v-model:show-modal="showFunnelAIModal"
    :type="type"
  ></FunnelAIModal>

  <StoresOnboardingModal
    v-if="props.type === FUNNEL_TYPE.STORE"
    v-model:show-modal="isShowStoresOnboardingModal"
    @showSteps="onClickStartOnboarding"
  />
  <StoresOnboardingSteps
    v-if="props.type === FUNNEL_TYPE.STORE"
    :isOpen="showStoresOnboardingSteps"
    :stores="tableData"
    :storeSetupData="storeSetupData"
    @showSteps="value => (showStoresOnboardingSteps = value)"
    @showCreateStoreModal="showCreateForm = true"
    @onBoardingProgress="updateOnBoardingProgress"
  />
</template>
<style>
td[data-col-key='actions']
  .n-button--default-type:not(.hl-icon-only):not(.hl-active-btn) {
  background-color: transparent !important;
  padding: 0 !important;
}

td[data-col-key='actions'] .n-button--default-type:not(.hl-icon-only):hover {
  background-color: #d0d5dd !important;
}
#StoresList .title-extra-slots {
  justify-content: space-between;
}
#store-oboarding-status-btn .n-progress--line {
  width: 80px;
  margin-left: 10px;
}
</style>
