<script lang="ts" setup>
import { useVueI18n } from '@/plugin/vue-i18n'
import { FunnelStep } from '@/types'
import { UIButton, UIRadio } from '@gohighlevel/ghl-ui'
import { ref } from 'vue'
const t = useVueI18n()

defineProps<{
  confirmingNewSplit: boolean
  updatingSplit: boolean
  additionalRoutes: []
  funnelDomain: string
  funnelStep: FunnelStep
  loadingStats: boolean
}>()
const emit = defineEmits<{
  (e: 'confirmStartSplit'): void
  (e: 'cancelSplit'): void
  (e: 'includeAllDomains', payload: string): void
  (e: 'startSplit'): void
}>()

const routeAllTraffic = ref('no')

const onChangeRouteAllTraffic = (value: string) => {
  routeAllTraffic.value = value
  emit('includeAllDomains', value)
}
</script>
<template>
  <div>
    <div v-if="!confirmingNewSplit" class="text-center">
      <h5 class="mt-2">{{ t('funnel.almostThere') }}</h5>
      <p v-if="updatingSplit">
        {{ t('funnel.splitTestConfirm') }}
      </p>
      <p v-else>
        {{ t('funnel.splitTestNotRunning') }}
      </p>
      <UIButton
        id="init-split-test"
        type="primary"
        class="mt-2"
        @click="emit('confirmStartSplit')"
      >
        {{ t('funnel.startSplitTest') }}
      </UIButton>
    </div>
    <div v-else>
      <div class="text-left p-2" v-if="additionalRoutes?.length">
        <p>
          {{ t('funnel.confirmIncomingRoutingTraffic') }}
        </p>
        <div>
          <a
            v-for="route of additionalRoutes"
            :key="route.id"
            class="w-full block text-center"
            ><span>{{ route.fullPath }}</span></a
          >
        </div>
        <div class="mt-3">
          <UIRadio
            id="yes"
            :checked="routeAllTraffic === 'yes'"
            value="yes"
            name="yes"
            @change="value => onChangeRouteAllTraffic('yes')"
          >
            <span class="text-xs text-gray-500">{{ t('common.yes') }}</span>
          </UIRadio>
          <UIRadio
            id="no"
            :checked="routeAllTraffic === 'no'"
            value="no"
            name="no"
            @change="value => onChangeRouteAllTraffic('no')"
          >
            <span class="text-xs text-gray-500"
              >{{ t('funnel.dontIncludeAboveDomains') }}
            </span>
          </UIRadio>
        </div>
      </div>
      <p class="text-sm" v-if="updatingSplit">
        {{ t('funnel.confirmSplitTestConfiguration') }}
      </p>
      <p v-else>
        {{ t('funnel.confirmSplitTest') }}
      </p>
      <div class="flex gap-3 justify-center mt-3">
        <UIButton
          id="pg-funnel-pages__btn-start-split-test"
          type="primary"
          @click="emit('startSplit')"
        >
          {{ t('common.apply') }}
        </UIButton>
        <UIButton
          id="pg-funnel-pages__btn-cancel-split-test"
          type="default"
          @click="emit('cancelSplit')"
        >
          {{ t('common.cancel') }}
        </UIButton>
      </div>
    </div>
  </div>
</template>
