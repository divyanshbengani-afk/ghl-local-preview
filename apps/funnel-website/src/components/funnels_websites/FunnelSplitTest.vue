<script lang="ts" setup>
import { useFunnelSplitTestHelper } from '@/composition/useFunnelSplitTestHelper'
import { useVueI18n } from '@/plugin/vue-i18n'
import { Funnel, FunnelServices } from '@/service/FunnelService'
import { StatsServices } from '@/service/StatServices'
import { FunnelPage, FunnelStep } from '@/types'
import { Beaker01Icon } from '@gohighlevel/ghl-icons/24/outline'
import { UISlider, UISpin } from '@gohighlevel/ghl-ui'
import { unwrapValue } from '@platform-ui/vue-compat-utils'
import moment from 'moment-timezone'
import { computed, inject, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import SplitTestIcon from '../../assets/img/artwork-split-test.png'
import FunnelSplitTestConfirmation from './FunnelSplitTestConfirmation.vue'
import FunnelSplitTestTable from './FunnelSplitTestTable.vue'
const props = defineProps<{
  variationPageExists: boolean
  funnelStep: FunnelStep
  controlPage: FunnelPage
  variationPage: FunnelPage
  funnelDomain: string
  route: any
  funnel: Funnel
}>()
const t = useVueI18n()
const store = inject<any>('store')
const router = useRouter()
const emitter = inject<any>('emitter')
const confirmingNewSplit = ref(false)
const loadingStats = ref(true)
const stats = ref()
const updatingSplit = ref(false)
const trafficForControlPage = ref(
  props.funnelStep.split ? props.funnelStep?.controlTraffic : 100
)
const additionalRoutes = ref()
const confirmingAdditionalRoutes = ref()
const routeAllTraffic = ref(props.funnelStep.split ? false : true)
const locationId = ref(unwrapValue(router?.currentRoute)?.params?.location_id)
const isSplitTestStared = ref(false)
const { getAdditionalRoutes } = useFunnelSplitTestHelper()

onMounted(async () => {
  try {
    routeAllTraffic.value = props.funnelStep.additionalRoutes
      ? props.funnelStep.additionalRoutes.length > 0
      : false
    additionalRoutes.value = await getAdditionalRoutes(
      props.funnel._id,
      props.funnelStep,
      props.funnelDomain
    )
    if (props.funnelStep.split) await getStepStats()
  } catch (err) {
    console.error(err)
    loadingStats.value = false
  }
})

const computedControlPageTraffic = computed({
  get: () => {
    return trafficForControlPage.value
  },
  set: value => {
    trafficForControlPage.value = parseInt(value, 10)
    confirmingNewSplit.value = true
    confirmingAdditionalRoutes.value = additionalRoutes.value.length > 0
    updatingSplit.value = props.funnelStep.split ? true : false
  },
})

const trafficForVariationPage = computed((): number => {
  return 100 - trafficForControlPage.value
})

const statsAvailable = computed(() => {
  if (stats.value && Object.keys(stats.value)?.length)
    return stats.value[props.controlPage._id] ||
      stats.value[props.variationPage._id]
      ? true
      : false
  return false
})

const getDateWithTimeZone = (timestamp: any) => {
  const locationTimezone =
    store?.state?.locations?.currentLocation?.timezone || 'America/New_York'
  return moment(timestamp)
    .tz(locationTimezone)
    .format('dddd MMM DD, YYYY hh:mm:ss A z')
}

const getStepStats = async () => {
  const funnelId = props.funnel._id
  const stepId = props.funnelStep.id
  const fromDate = moment(props.funnelStep?.splitStartedAt).format('YYYY-MM-DD')

  const toDate = moment().format('YYYY-MM-DD')

  const controlUrl = props.controlPage?.url
  const variationUrl = props.variationPage?.url
  try {
    const { data } = await StatsServices.getFunnelStats({
      funnelId,
      stepId,
      fromDate,
      toDate,
      controlPageUrl: controlUrl,
      variationPageUrl: variationUrl,
      locationId: locationId.value,
    })
    if (data) {
      populateStats(data)
    }
  } catch (error) {
    console.error('Error while populating funnel stats', error)
  }
}
const populateStats = (data: any) => {
  loadingStats.value = false
  const stepStats =
    data.find((x: any) => x.stepId === props.funnelStep.id) || {}
  if (!stepStats) return
  const { pageStats } = stepStats
  const funnelStats: any = {}
  funnelStats[props.controlPage._id] =
    pageStats?.find((x: any) => x.pageId === props.controlPage._id) || {}
  funnelStats[props.variationPage._id] =
    pageStats?.find((x: any) => x.pageId === props.variationPage._id) || {}
  stats.value = funnelStats
}

const showAlert = () => {
  if (!(props.funnelDomain && props.funnelDomain.length)) {
    alert(t('common.attachDomain'))
    return false
  }
  return true
}

const confirmStartSplit = () => {
  const continueExecution = showAlert()
  if (!continueExecution) return
  confirmingNewSplit.value = true
  confirmingAdditionalRoutes.value = additionalRoutes.value.length > 0
  if (!props.funnelStep.split) {
    trafficForControlPage.value = 50
    computedControlPageTraffic.value = trafficForControlPage.value
  }
}

const cancelSplit = () => {
  confirmingNewSplit.value = false
  updatingSplit.value = false
  if (!props.funnelStep.split) {
    trafficForControlPage.value = 100
  } else {
    trafficForControlPage.value = props.funnelStep.controlTraffic
  }
}

const startSplit = async () => {
  try {
    const continueExecution = showAlert()
    if (!continueExecution) return
    if (!confirm(t('common.applyChanges'))) return false
    emitter.emit('showLoader', true)
    isSplitTestStared.value = true
    confirmingAdditionalRoutes.value = false

    await FunnelServices.updateFunnelStep({
      funnelId: props.funnel._id,
      payload: {
        stepId: props.funnelStep.id,
        split: true,
        control_traffic: computedControlPageTraffic.value,
        split_started_at: moment().format('MMMM D, YYYY [at] h:mm:ss A [UTC]Z'),
        split_ended_at: null,
        route_all_requests: additionalRoutes.value.length
          ? routeAllTraffic.value
          : true,
        additional_routes: routeAllTraffic.value
          ? additionalRoutes.value.map(({ id: lookup_id, path, domain }) => {
              return {
                lookup_id,
                path,
                domain,
              }
            })
          : [],
      },
    })
    setTimeout(() => {
      confirmingNewSplit.value = false
      updatingSplit.value = false
      isSplitTestStared.value = false
      emitter.emit('refreshFunnelPage')
    }, 4000)
  } catch (error) {
    confirmingNewSplit.value = false
    isSplitTestStared.value = false
    updatingSplit.value = false
    console.error(error)
  }
}
const onChangeIncludeAllDomains = val => {
  routeAllTraffic.value = val === 'yes' ? true : false
}
</script>
<template>
  <div class="split-text-container mt-4">
    <div v-if="variationPageExists">
      <div class="bg-blue-50 p-3 rounded">
        <UISlider v-model:value="computedControlPageTraffic" />
        <div class="flex justify-between">
          <span class="text-xs"
            ><b>{{ trafficForControlPage }}%</b> {{ t('funnel.traffic') }}</span
          >
          <span class="text-xs"
            ><b>{{ trafficForVariationPage }}%</b> {{ t('funnel.traffic') }}
          </span>
        </div>
      </div>
      <div
        v-if="!confirmingNewSplit && funnelStep?.split && !updatingSplit"
        class="bg-gray-100 p-2 mt-3"
      >
        <div class="flex text-blue-500 justify-center items-center">
          <Beaker01Icon class="h-4 w-4" />
          <p class="ml-1 text-base">
            {{ t('funnel.splitTestRunning') }}
            <span v-if="funnelStep?.splitStartedAt">{{
              t('common.from')
            }}</span>
          </p>
        </div>
        <p
          class="text-center text-xs mt-2 mb-0"
          v-if="funnelStep.splitStartedAt"
        >
          {{ getDateWithTimeZone(funnelStep.splitStartedAt) }}
        </p>
        <div v-if="loadingStats && !statsAvailable" class="loading-stats">
          <UISpin class="flex" />
          <p>{{ t('funnel.loadingSplitTest') }}</p>
        </div>
        <div v-else-if="!loadingStats && statsAvailable">
          <FunnelSplitTestTable
            :stats="stats"
            :controlPage="controlPage"
            :variationPage="variationPage"
          />
        </div>
        <div v-else class="text-center p-3">
          <p>{{ t('funnel.noSplitTestStats') }}</p>
        </div>
        <div class="flex flex-col p-2 rounded-t mt-2 bg-gray-100 w-72">
          <span class="ml-1 text-base text-blue-500 text-center">
            {{ t('funnel.routingTrafficFrom') }}</span
          >
          <ol class="pl-4 list-decimal">
            <li class="list-item break-words">
              <a
                :href="'https://' + funnelDomain + funnelStep.url"
                target="_blank"
                >{{ funnelDomain }}{{ funnelStep.url }}</a
              >
            </li>
            <div v-if="routeAllTraffic">
              <li
                v-for="route of additionalRoutes"
                class="list-item break-words"
                :key="route.id"
              >
                <a :href="'https://' + route.fullPath" target="_blank">{{
                  route.fullPath
                }}</a>
              </li>
            </div>
          </ol>
        </div>
      </div>

      <FunnelSplitTestConfirmation
        v-else
        :confirmingNewSplit="confirmingNewSplit"
        :updatingSplit="updatingSplit"
        :additionalRoutes="additionalRoutes"
        :funnelDomain="funnelDomain"
        :loadingStats="loadingStats"
        :funnelStep="funnelStep"
        :isSplitTestStared="isSplitTestStared"
        @confirmStartSplit="confirmStartSplit"
        @cancelSplit="cancelSplit"
        @includeAllDomains="val => onChangeIncludeAllDomains(val)"
        @startSplit="startSplit"
      />
    </div>
    <div v-else class="start-split-test">
      <img :alt="t('funnel.splitTestRunning')" :src="SplitTestIcon" class="icon-split-test" />
      <h4>{{ t('funnel.startSplitTest') }}</h4>
      <p>{{ t('funnel.optimizeLeadsAndSales') }}</p>
    </div>
  </div>
</template>
<style>
.split-text-container {
  padding: 0 15px;
}
.start-split-test {
  display: flex;
  justify-content: center;
  flex-direction: column;
  align-items: center;
  margin-top: 25px;
}
.start-split-test h4 {
  font-size: 16px;
}
.start-split-test p {
  text-align: center;
}
.icon-split-test {
  width: 200px;
  height: 150px;
}
@media (min-width: 1200px && max-width: 1600px) {
  .split-text-container {
    -webkit-box-flex: 0;
    -ms-flex: 0 0 39.33333%;
    flex: 0 0 39.33333%;
    max-width: 39.33333%;
  }
}

@media (min-width: 1600px) {
  .split-text-container {
    -webkit-box-flex: 0;
    -ms-flex: 0 0 33.33333%;
    flex: 0 0 33.33333%;
    max-width: 33.33333%;
  }
}
</style>
