<script name="DomainConnectLoader" setup lang="ts">
import { UIProgress, UITextLgMedium, UITextSmNormal } from '@gohighlevel/ghl-ui'
import { computed } from 'vue'
import dnsrecordLoadingStateImage from '../../../assets/svg/dnsrecordloadingstate.svg'
import providerLoadingStateImage from '../../../assets/svg/providerloadingstate.svg'
import retrievingLoadingStateImage from '../../../assets/svg/retrievingloadingstate.svg'
import { useVueI18n } from '../../plugin/vue-i18n'

const props = defineProps<{
  loadingPercentage: number
}>()

const t = useVueI18n()

const imageData = computed(() => {
  if (props.loadingPercentage < 30) {
    return {
      src: providerLoadingStateImage,
      alt: t('findingProviderDetails'),
      text: t('findingProviderDetails'),
    }
  } else if (props.loadingPercentage >= 30 && props.loadingPercentage < 70) {
    return {
      src: dnsrecordLoadingStateImage,
      alt: t('retrievingDNSRecord'),
      text: t('retrievingDNSRecord'),
    }
  } else {
    return {
      src: retrievingLoadingStateImage,
      alt: t('finalizingSetup'),
      text: t('finalizingSetup'),
    }
  }
})
</script>

<template>
  <div
    class="flex gap-5 items-center"
    data-testid="domain-connect-loader"
    role="status"
    aria-live="polite"
  >
    <Transition name="fade" mode="out-in">
      <img
        :key="imageData.src"
        :src="imageData.src"
        width="96"
        height="97"
        :alt="imageData.alt"
        role="presentation"
      />
    </Transition>
    <div class="flex-1 flex flex-col justify-between gap-3">
      <UITextLgMedium role="heading" aria-level="2">
        {{ t('settingUpDomain') }}
      </UITextLgMedium>
      <UIProgress
        :percentage="loadingPercentage"
        indicator-placement="outside"
        :show-indicator="false"
        type="line"
        :processing="true"
        :aria-valuenow="loadingPercentage"
        aria-valuemin="0"
        aria-valuemax="100"
        data-testid="loading-progress"
      />
      <UITextSmNormal :key="imageData.text" class="animate-text" role="status">
        {{ imageData.text }}
      </UITextSmNormal>
    </div>
  </div>
</template>

<style scoped>
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.5s;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}

@keyframes slide-up {
  0% {
    transform: translateY(-50%);
  }
  100% {
    transform: translateY(0);
  }
}

.animate-text {
  animation: slide-up 0.5s ease-out forwards;
}
</style>
