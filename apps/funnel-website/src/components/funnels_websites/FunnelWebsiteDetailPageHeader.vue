<script lang="ts" setup>
import { useVueI18n } from '@/plugin/vue-i18n'
import { Funnel, FunnelServices } from '@/service/FunnelService'
import { FUNNEL_TYPE } from '@/types'
import {
  ArrowLeftIcon,
  InfoCircleIcon,
  LinkExternal01Icon,
  Share07Icon,
} from '@gohighlevel/ghl-icons/24/outline'
import {
  UIButton,
  UITextLgMedium,
  UITextSmMedium,
  UITooltip,
} from '@gohighlevel/ghl-ui'
import { unwrapValue } from '@platform-ui/vue-compat-utils'
import { computed, inject, ref } from 'vue'
import { useRouter } from 'vue-router'
import UpgradeConfirmationModal from '../common/UpgradeConfirmationModal.vue'
import FunnelUrlModal from './FunnelUrlModal.vue'
import FunnelWebsiteShareModal from './FunnelWebsiteShareModal.vue'
const props = defineProps<{
  funnel: Funnel
  funnelDomain: string
  funnelLink: string
}>()
const emit = defineEmits<{
  (e: 'onBackClick'): void
}>()
const t = useVueI18n()
const store = inject<any>('store')
const router = useRouter()

const user = store?.state?.user?.user
const showUpgradeConfirmationModal = ref(false)
const showShareFunnelModal = ref(false)
const showFunnelUrlModal = ref(false)
const rollBackingUpgradedFunnel = ref(false)

const funnelIsWebsite = computed((): boolean => {
  return (
    props.funnel.type === FUNNEL_TYPE.WEBSITE ||
    props.funnel.type === FUNNEL_TYPE.WEBINAR
  )
})

const entityName = computed((): string => {
  if (props.funnel.isStoreActive) {
    return t('common.store')
  }
  if (props.funnel.type === FUNNEL_TYPE.WEBINAR) {
    return t('common.webinar')
  }
  if (funnelIsWebsite.value) {
    return t('common.website')
  }
  return t('common.funnel')
})

const entityKey = computed((): string => {
  if (props.funnel.isStoreActive) {
    return 'store'
  }
  if (props.funnel.type === FUNNEL_TYPE.WEBINAR) {
    return 'webinar'
  }
  if (funnelIsWebsite.value) {
    return 'website'
  }
  return 'funnel'
})

const allowRollbackOption = computed((): boolean => {
  return unwrapValue(router.currentRoute)?.query?.debug === 'true'
})

const rollbackUpgradedFunnel = async () => {
  if (rollBackingUpgradedFunnel.value) return
  if (!confirm(`${t('common.rollBackConfirmText')}`)) return
  rollBackingUpgradedFunnel.value = true
  try {
    await FunnelServices.rollbackUpgradeFunnel({
      funnelId: props.funnel._id,
      locationId: unwrapValue(router.currentRoute)?.params?.location_id,
    })
  } catch (error: any) {
    alert(error?.response?.data?.message || t('common.failedToRollBack'))
  }
  rollBackingUpgradedFunnel.value = false
}
</script>
<template>
  <section id="header">
    <div>
      <div
        class="inline-flex items-center text-blue-600 cursor-pointer"
        @click="e => emit('onBackClick')"
      >
        <ArrowLeftIcon class="w-3 h-3 mr-1 cursor-pointer" />
        <UITextSmMedium>{{ t('common.back') }}</UITextSmMedium>
      </div>
    </div>
    <div class="flex items-center justify-between">
      <div class="flex items-center">
        <UITextLgMedium class="text-black">{{ funnel.name }}</UITextLgMedium>
      </div>
      <div class="flex items-center">
        <UIButton
          id="share"
          v-if="funnel.orderFormVersion !== 2"
          type="primary"
          @click="showUpgradeConfirmationModal = true"
          class="mx-2 px-2 h-8"
        >
          {{ t('common.upgradeToVersion2') }}
        </UIButton>
        <UIButton
          v-if="
            allowRollbackOption &&
            funnel.orderFormVersion === 2 &&
            funnel.upgradedBy
          "
          id="roll-back"
          type="error"
          @click="rollbackUpgradedFunnel"
          :loading="rollBackingUpgradedFunnel"
          >{{ t('common.rollBackToVersion1') }}</UIButton
        >
        <UITooltip
          v-if="user && user.type === 'agency'"
          trigger="hover"
          placement="top"
        >
          <template #trigger>
            <UIButton
              id="share"
              type="primary"
              @click="showShareFunnelModal = true"
              class="mx-2 px-2 h-8"
            >
              <Share07Icon class="w-4 h-4 cursor-pointer" />
            </UIButton>
          </template>
          {{ t(`${entityKey}.shareModalTitle`) }}
        </UITooltip>
        <UITooltip v-if="funnelDomain" trigger="hover" placement="top">
          <template #trigger>
            <a :href="funnelLink" target="_blank">
              <UIButton
                id="visit-funnel-url"
                type="default"
                class="mx-2 px-2 h-8"
              >
                <LinkExternal01Icon class="w-4 h-4 cursor-pointer" />
              </UIButton>
            </a>
          </template>
          {{ t('common.visitFunnelUrl', { entityName }) }}
        </UITooltip>
        <UITooltip
          v-if="props.funnel.type !== FUNNEL_TYPE.WEBINAR"
          trigger="hover"
          placement="top"
        >
          <template #trigger>
            <UIButton
              id="funnel-url-info"
              :disabled="!funnelDomain"
              type="default"
              class="mx-2 px-2 h-8"
              @click="showFunnelUrlModal = true"
            >
              <InfoCircleIcon class="w-4 h-4 cursor-pointer" />
            </UIButton>
          </template>
          {{ t('common.whatIsTheUrl', { entityName }) }}
        </UITooltip>
        <UITooltip trigger="hover" placement="top" v-else>
          <template #trigger>
            <a
              href="https://help.gohighlevel.com/support/solutions/articles/155000004125-webinar-funnels"
              target="_blank"
            >
              <UIButton
                id="visit-funnel-url"
                type="default"
                class="mx-2 px-2 h-8"
              >
                <InfoCircleIcon class="w-4 h-4 cursor-pointer" />
              </UIButton>
            </a>
          </template>
          {{ t('webinar.howWebinarWorks') }}
        </UITooltip>
      </div>
    </div>
    <FunnelWebsiteShareModal
      v-model:show-modal="showShareFunnelModal"
      :funnelDetails="funnel"
    />
    <UpgradeConfirmationModal
      :show="showUpgradeConfirmationModal"
      :funnel="funnel"
      @closeModal="showUpgradeConfirmationModal = false"
    />
    <FunnelUrlModal
      :show="showFunnelUrlModal"
      :entityName="entityName"
      :funnelLink="funnelLink"
      @closeModal="showFunnelUrlModal = false"
    />
  </section>
</template>
