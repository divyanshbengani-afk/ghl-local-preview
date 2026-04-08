<!-- eslint-disable vue/no-dupe-keys -->
<script lang="ts" setup>
import { useFunnelPagesHelper } from '@/composition/useFunnelPagesHelper'
import { getFunnelSourceType, getOptimizedThumbnailUrl } from '@/helper/const'
import { useVueI18n } from '@/plugin/vue-i18n'
import { Step } from '@/service/FunnelService'
import { FunnelPage } from '@/types'
import {
  ArrowRightIcon,
  ChevronDownIcon,
  Edit05Icon,
  Flag02Icon,
  LinkExternal01Icon,
  Pencil01Icon,
  PlusIcon,
  Settings01Icon,
  Trash01Icon,
  Trophy01Icon,
  XCircleIcon,
} from '@gohighlevel/ghl-icons/24/outline'
import {
  UIButton,
  UIButtonGroup,
  UIDropdown,
  UISpin,
  UITag,
  UITooltip,
  renderIcon,
} from '@gohighlevel/ghl-ui'
import { inject, ref } from 'vue'
import { useRouter } from 'vue-router'
import emptyPreview from '../../assets/img/empty-preview.png'
import OnlineUserAvatar from './OnlineUserAvatar.vue'
const props = defineProps<{
  pageDetails: FunnelPage
  controlPage: FunnelPage
  variationPage: FunnelPage
  importingFunnelStep: boolean
  funnelStep: Step
  pageType: string
  funnelDomain: string
  cloningControlPage: boolean
  stepId: string
  funnelId: string
  funnelIsWebsite: boolean
  locationId: string
  importingPageIndex: number
  domainId: string
  controlPageViewers?: any
  variationPageViewers?: any
  tagType: 'default' | 'error' | 'primary' | 'success' | 'warning' | 'info'
}>()

const t = useVueI18n()
const router = useRouter()
const route = inject<any>('route')
const emitter = inject<any>('emitter')
const addPageVariationModalShown = ref(false)
const screenshotLoaded = ref(false)
const isImageError = ref(false)
const {
  creatingVariation,
  navigateToBuilderPage,
  getPreviewUrl,
  declareWinner,
  cloneControlPage,
  createVariationPage,
} = useFunnelPagesHelper()

const addPageVariation = () => {
  if (!(props.funnelDomain && props.funnelDomain.length)) {
    alert(`${t('funnel.pleaseAttachDomain')}`)
    return false
  }
  addPageVariationModalShown.value = !addPageVariationModalShown.value
}
const onLoadImage = () => {
  screenshotLoaded.value = true
  isImageError.value = false
}

const onErrorImage = () => {
  isImageError.value = true
}
const options = [
  {
    label: `${t('common.editPage')}`,
    key: 'edit',
    icon: renderIcon(Pencil01Icon),
  },
  {
    label: `${t('common.editInNewTab')}`,
    key: 'editInNewTab',
    icon: renderIcon(Edit05Icon),
  },
]

const onSelect = (val, page) => {
  const currentPath = route?.path || ''
  const sourceType = getFunnelSourceType(currentPath)
  const query = sourceType ? { source: sourceType } : undefined
  if (val === 'edit')
    router.push({
      name: 'page-builder-edit',
      params: { location_id: props.locationId, page_id: page._id },
      query,
    })
  else if (val === 'editInNewTab') {
    const path = router.resolve({
      name: 'page-builder-edit',
      params: { location_id: props.locationId, page_id: page._id },
      query,
    })
    window.open(path.href)
  }
}
const openFunnelPageUrl = () => {
  const url = getPreviewUrl(
    { _id: props.pageDetails._id, url: props.pageDetails.url },
    props.funnelDomain
  )
  window.open(url)
}

const _declareWinner = () => {
  declareWinner(
    props.pageDetails,
    props.controlPage,
    props.variationPage,
    props.funnelStep,
    props.funnelId
  )
}

const _cloneControlPage = async () => {
  await cloneControlPage(
    props.controlPage,
    props.funnelStep,
    props.funnelDomain,
    props.variationPage?._id,
    props.domainId
  )
}

const createVariation = async () => {
  await createVariationPage(
    props.funnelStep,
    props.funnelDomain,
    props.domainId
  )
  addPageVariationModalShown.value = !addPageVariationModalShown.value
}
</script>
<template>
  <!-- If page exists -->
  <div id="funnel-page-card" class="w-full mb-2" v-if="pageDetails">
    <UITag :type="tagType" size="medium"
      ><template #icon> <Flag02Icon class="w-4 h-4" /> </template
      >{{ t(`common.${pageType.toLowerCase()}`) }}</UITag
    >
    <div
      id="funnel-page-image"
      :class="[
        'h-64 relative border rounded-md',
        pageType === 'Control' ? 'border-blue-600' : 'border-green-400',
      ]"
    >
      <img
        v-if="pageDetails.previewSnapshot && !isImageError"
        class="absolute top-1/2 left-1/2 funnel-page-preview"
        :src="getOptimizedThumbnailUrl(pageDetails.previewSnapshot)"
        alt=""
        @load="onLoadImage"
        @error="onErrorImage"
      />
      <div v-else-if="pageDetails.pageDataDownloadUrl && !isImageError">
        <img
          :src="emptyPreview"
          :alt="t('common.emptyPage')"
          class="absolute top-1/2 left-1/2"
        />
      </div>
      <div v-else-if="!isImageError" class="h-full" id="empty-funnel-page">
        <div
          v-if="importingFunnelStep && importingPageIndex === 0"
          class="h-full"
        >
          <UISpin class="flex h-full" />
        </div>
        <div
          v-else-if="pageType === 'Control'"
          class="h-full w-full p-5 flex items-center justify-center flex-col"
        >
          <UIButton
            type="primary"
            class="w-full"
            @click="emitter.emit('openImportModal', 0)"
            id="pg-funnel-pages__btn-funnel-control-page-import"
            >{{ t('common.useExisting') }}</UIButton
          >
          <UIButton
            id="create-from-blank"
            type="default"
            class="mt-3 w-full"
            :aria-label="t('common.createFromBlank')"
            @click="navigateToBuilderPage(pageDetails._id)"
            >{{ t('common.createFromBlank') }}</UIButton
          >
        </div>
      </div>
      <div
        v-if="pageDetails.previewSnapshot && !screenshotLoaded"
        class="h-full bg-white rounded-md"
      >
        <UISpin class="flex h-full items-center" />
      </div>
      <div
        v-if="funnelStep.split && pageDetails.previewSnapshot"
        :class="[
          'declare-winner absolute',
          pageType === 'Control' ? '--control' : '--variation',
        ]"
      >
        <UIButton
          :id="
            pageType === 'Control'
              ? 'declare-winner-control'
              : 'declare-winner-variation'
          "
          :class="[
            'bg-white mb-5 w-full',
            pageType === 'Control' ? 'text-blue-500' : 'text-green-500',
          ]"
          @click="navigateToBuilderPage(pageDetails._id)"
        >
          {{ t('common.openEditor') }}
        </UIButton>
        <UIButton
          :id="
            pageType === 'Control'
              ? 'declare-winner-control'
              : 'declare-winner-variation'
          "
          :class="[
            'bg-white w-full',
            pageType === 'Control' ? 'text-blue-500' : 'text-green-500',
          ]"
          @click="_declareWinner"
        >
          <Trophy01Icon
            :class="[
              'h-4 w-4 mr-2',
              pageType === 'Control'
                ? 'fill-blue-500 stroke-blue-500'
                : 'fill-green-500 stroke-green-500',
            ]"
          />
          {{ t('funnel.declareWinner') }}
          <ArrowRightIcon
            :class="[
              'h-4 w-4 mr-2',
              pageType === 'Control'
                ? 'fill-blue-500 stroke-blue-500'
                : 'fill-green-500 stroke-green-500',
            ]"
          />
        </UIButton>
      </div>
    </div>
    <div class="flex justify-between mt-2 flex-wrap">
      <UIButtonGroup>
        <UIButton
          id="v-edit-page"
          class="px-3"
          type="primary"
          @click="onSelect('edit', pageDetails)"
          >{{ t('common.edit') }}</UIButton
        >
        <UIDropdown
          id="v-edit-page-dropdown"
          :options="options"
          @select="val => onSelect(val, pageDetails)"
        >
          <UIButton class="px-2" id="v-edit-page-dropdown-icon" type="primary"
            ><ChevronDownIcon class="h-4 w-4"
          /></UIButton>
        </UIDropdown>
      </UIButtonGroup>

      <div>
        <UITooltip trigger="hover" placement="bottom">
          <template #trigger>
            <UIButton id="preview-page" class="mr-2" @click="openFunnelPageUrl">
              <LinkExternal01Icon class="h-4 w-4" />
            </UIButton>
          </template>
          {{ t('common.viewPage') }}
        </UITooltip>
        <UIButton
          v-if="pageType !== 'Control'"
          id="delete-page"
          class="mr-2"
          @click="
            () =>
              emitter.emit('showDeletePageModal', {
                pageId: pageDetails._id,
                step: funnelStep,
              })
          "
        >
          <Trash01Icon class="h-4 w-4" />
        </UIButton>
        <UIButton
          id="edit-page"
          @click="() => emitter.emit('showEditPageModal', pageDetails)"
          ><Settings01Icon class="h-4 w-4"
        /></UIButton>
      </div>
    </div>
    <div class="flex justify-end mt-3" id="active-user">
      <OnlineUserAvatar
        :users="
          pageType === 'Control' ? controlPageViewers : variationPageViewers
        "
      />
    </div>
  </div>
  <!-- Empty page -->
  <div v-else id="funnel-page-card">
    <UITag :type="tagType" size="medium"
      ><template #icon> <Flag02Icon class="w-4 h-4" /> </template
      >{{ t(`common.${pageType.toLowerCase()}`) }}</UITag
    >
    <div
      id="funnel-page-image"
      :class="[
        'h-64 relative border rounded-md border-dashed border-slate-300',
      ]"
    >
      <UISpin
        v-if="creatingVariation"
        class="flex h-full w-full justify-center"
      />
      <div
        v-if="!creatingVariation"
        class="h-full w-full flex justify-center items-center"
      >
        <UISpin
          v-if="
            cloningControlPage ||
            (importingFunnelStep && importingPageIndex === 1)
          "
          class="flex"
        />
        <div
          v-else-if="addPageVariationModalShown && !importingFunnelStep"
          class="relative w-full"
        >
          <div
            class="absolute bg-white border border-slate-300 add-page-variation"
          >
            <div class="relative">
              <UIButton
                id="close-create-variation"
                class="p-0 h-4 float-right absolute close-button"
                size="small"
                @click="addPageVariationModalShown = false"
              >
                <XCircleIcon class="h-4 w-4 float-right" />
              </UIButton>
            </div>
            <div
              id="empty-funnel-page"
              class="flex flex-col justify-center text-center h-full w-full rounded-md"
            >
              <UIButton
                id="pg-funnel-pages__btn-create-variation-clone"
                type="primary"
                @click="_cloneControlPage"
              >
                {{ t('funnel.duplicateControlPage') }}
              </UIButton>
              <UIButton
                id="pg-funnel-pages__btn-funnel-variation-page-import"
                class="mt-3"
                type="primary"
                @click="emitter.emit('openImportModal', 1)"
              >
                {{ t('common.useExisting') }}
              </UIButton>
              <UIButton
                type="default"
                class="mt-3"
                :title="t('common.createFromBlank')"
                id="pg-funnel-pages__btn-create-variation-blank"
                @click="createVariation"
              >
                {{ t('common.createFromBlank') }}
              </UIButton>
            </div>
          </div>
        </div>
        <UIButton
          v-if="
            !addPageVariationModalShown &&
            !creatingVariation &&
            !importingFunnelStep
          "
          id="create-variation"
          type="tertiary"
          @click="addPageVariation"
        >
          <PlusIcon class="h-4 w-4 mr-2"></PlusIcon>
          {{ t('funnel.createVariation') }}
        </UIButton>
      </div>
    </div>
  </div>
</template>
<style>
#funnel-page-card {
  position: relative;
}
#funnel-page-image img {
  transform: translate(-50%, -50%);
}
#create-variation {
  background-color: transparent;
  box-shadow: none;
}
#create-variation:hover {
  background-color: transparent;
}
.add-page-variation {
  transform: translate(6%, -50%);
  padding: 2rem 2.8rem;
  width: 90%;
  box-shadow: 0px 1px 11px rgba(0, 0, 0, 0.21);
}
.close-button {
  top: -20px;
  right: -35px;
  transform: translate(100%, -100%);
}
.declare-winner {
  display: none;
}

.--control {
  background: #188bf6a8;
}

.--variation {
  background: #27ae60a8;
}

#funnel-page-image:hover .declare-winner {
  text-align: center;
  position: absolute;
  margin: auto;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: d rgba(24, 139, 246, 0.8);
  color: #fff;
  padding: 20px;
  display: -webkit-box;
  display: -ms-flexbox;
  display: flex;
  -webkit-box-align: center;
  -ms-flex-align: center;
  align-items: center;
  -webkit-box-pack: center;
  -ms-flex-pack: center;
  justify-content: center;
  -webkit-box-orient: vertical;
  -webkit-box-direction: normal;
  -ms-flex-direction: column;
  flex-direction: column;
  opacity: 1;
  -webkit-transition: all 0.2s ease-in-out 0s;
  transition: all 0.2s ease-in-out 0s;
}
#declare-winner-control:hover {
  color: #3b82f6;
}
#declare-winner-variation:hover {
  color: #22c55e;
}
#empty-funnel-page .n-button .n-button__content {
  white-space: nowrap;
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
}

@media (min-width: 2000px) {
  .funnel-page-preview {
    height: auto;
    width: 100%;
  }
}
</style>
