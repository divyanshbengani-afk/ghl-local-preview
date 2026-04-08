<script lang="ts" setup>
import { useVueI18n } from '@/plugin/vue-i18n'
import { Funnel, FunnelServices } from '@/service/FunnelService'
import { PaymentServices } from '@/service/PaymentService'
import { InfoCircleIcon } from '@gohighlevel/ghl-icons/24/outline'
import {
  UIInput,
  UIModal,
  UIModalContent,
  UIModalFooter,
  UIModalHeader,
  UITag,
} from '@gohighlevel/ghl-ui'
import { inject, onMounted, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'

const props = defineProps<{
  show: boolean
  funnel: Funnel
}>()
const emit = defineEmits<{
  (e: 'closeModal'): void
}>()
const t = useVueI18n()
const router = useRouter()
const route = useRoute()
const emitter = inject<any>('emitter')
const locationId = ref(route.params.location_id)

const stripeConnected = ref(false)
const upgradeConfirmationText = ref('')
const showUpgradingModal = ref(false)
const loading = ref(false)

onMounted(() => {
  fetchStripeIntegration()
})

watch(
  () => props.show,
  () => {
    upgradeConfirmationText.value = ''
  }
)

const fetchStripeIntegration = async () => {
  try {
    const { data: locationStripeKeys } =
      await PaymentServices.findStripeIntegration({
        location_id: locationId.value,
      })
    stripeConnected.value = !!(
      locationStripeKeys?.live?.publishableKey ||
      locationStripeKeys?.test?.publishableKey
    )
  } catch (error) {
    console.error(error)
  }
}

const upgradeConfirmed = async () => {
  if (props.funnel._id && locationId.value) {
    loading.value = true
    showUpgradingModal.value = true
    try {
      await FunnelServices.upgradeFunnel({
        funnelId: props.funnel._id,
        locationId: locationId.value,
      })
      setTimeout(() => {
        emit('closeModal')
        emitter.emit('fetch-funnel')
        loading.value = false
        showUpgradingModal.value = false
      }, 4000)
    } catch (error) {
      loading.value = false
      alert(error?.response?.data?.message || t('common.failedToUpgrade'))
      emit('closeModal')
    }
  }
}
const goToPaymentsIntegrations = () => {
  emit('closeModal')
  router.push({
    name: 'payment-integrations',
    params: { location_id: locationId.value },
  })
}

const onPositiveClick = () => {
  stripeConnected.value ? upgradeConfirmed() : goToPaymentsIntegrations()
}
</script>

<template>
  <UIModal :show="show" id="delete-funnel-stats-modal">
    <template #header>
      <UIModalHeader
        id="delete-funnel-header"
        type="primary"
        :title="`${t('common.upgradeFunnel')} - ${funnel.name}`"
        @close="emit('closeModal')"
      >
      </UIModalHeader>
    </template>
    <UIModalContent class="pt-0">
      <div v-if="stripeConnected">
        <div v-if="!showUpgradingModal">
          <UITag type="warning" size="medium" class="w-full">
            <InfoCircleIcon class="h-4 w-4 mr-2 inline" />
            <span>{{ t('common.warningText') }}</span>
          </UITag>
          <div class="my-3">
            <div class="text-left font-bold">{{ t('common.whyUpgrade') }}</div>
            <ul class="list-disc ml-4 mr-4">
              <li>
                {{ t('common.upgradeModalInfo1') }}
              </li>
              <li>
                {{ t('common.upgradeModalInfo2') }}
              </li>
              <li>{{ t('common.upgradeModalInfo3') }}</li>
            </ul>
          </div>
          <span class="text-gray-700 font-bold">
            {{ t('common.confirmUpgrade') }}
          </span>
          <UIInput
            id="confirm-text"
            v-model="upgradeConfirmationText"
            placeholder=""
            :disabled="loading"
          />
        </div>
        <div v-else class="m-4 text-center">
          <div class="mb-2">
            {{ t('common.upgradeModalInfo4') }}
          </div>
          <div class="font-bold">
            {{ t('common.upgradeModalInfo5') }}
          </div>
        </div>
      </div>
      <div v-else class="ml-4 mr-4 text-center font-bold text-slate-500">
        <div class="mb-2">
          {{ t('common.upgradeModalInfo6') }}
        </div>
        <div>
          {{ t('common.upgradeModalInfo7') }}
        </div>
      </div>
    </UIModalContent>
    <template #footer>
      <UIModalFooter
        :positive-text="
          stripeConnected ? t('common.yesUpgrade') : t('common.switchToStripe')
        "
        :negativeText="t('common.cancel')"
        :loading="loading"
        :disabled="upgradeConfirmationText !== 'UPGRADE'"
        @positive-click="onPositiveClick"
        @negative-click="emit('closeModal')"
        id="modal-footer"
        type="primary"
      >
      </UIModalFooter>
    </template>
  </UIModal>
</template>
<style></style>
