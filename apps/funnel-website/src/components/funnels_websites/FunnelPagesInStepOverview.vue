<script lang="ts" setup>
import { useFunnelPagesHelper } from '@/composition/useFunnelPagesHelper'
import config from '@/config'
import { Funnel, Step } from '@/service/FunnelService'
import { FunnelPage } from '@/types'
import isEmpty from 'lodash/isEmpty'
import moment from 'moment-timezone'
import { computed, inject, onMounted, ref, watch } from 'vue'
import FunnelPageCard from './FunnelPageCard.vue'
import FunnelSplitTest from './FunnelSplitTest.vue'
import { useRoute } from 'vue-router'
const route = useRoute()
const props = defineProps<{
  funnel: Funnel
  funnelDomain: string
  funnelPages: FunnelPage[]
  funnelStep: Step
  stepId: string
  editorActiveViewers: any
  importingFunnelStep: boolean
  importingPageIndex: number
  funnelIsWebsite: boolean
}>()

const { currentLocationId, creatingVariation, cloningControlPage } =
  useFunnelPagesHelper()
const store = inject<any>('store')
const routeAllTraffic = ref(props.funnelStep.split ? false : true)

onMounted(async () => {
  currentLocationId.value = route.params.location_id
  routeAllTraffic.value = props.funnelStep.additional_routes
    ? props.funnelStep.additional_routes.length > 0
    : false
})

const controlPage = computed((): FunnelPage => {
  return props.funnelPages[0]
})

const variationPage = computed((): FunnelPage => {
  return props.funnelPages[1]
})

const controlPageViewers = computed(() => {
  const page = props.funnelPages[0]
  const activeUsers = props.editorActiveViewers
    ? JSON.parse(props.editorActiveViewers).find(
        (viewer: any) => viewer.alt_id.includes(`page_${page._id}`) > 0
      )
    : undefined
  return activeUsers ? filterUsers(activeUsers.active_users) : []
})

const variationPageViewers = computed(() => {
  const page = props.funnelPages[1]
  if (!page) return []
  const activeUsers = props.editorActiveViewers
    ? JSON.parse(props.editorActiveViewers).find(
        (viewer: any) => viewer.alt_id.includes(`page_${page._id}`) > 0
      )
    : undefined
  return activeUsers ? filterUsers(activeUsers.active_users) : []
})

const controlPageExists = computed((): boolean => {
  if (controlPage.value && !isEmpty(controlPage.value)) {
    return true
  }
  return false
})

const variationPageExists = computed((): boolean => {
  if (variationPage.value && !isEmpty(variationPage.value)) {
    return true
  }

  return false
})

const getBuilderUrl = (page: FunnelPage): string => {
  const pageId = page._id
  let url
  if (config.mode === 'development') {
    url = 'http://localhost:3333'
  } else {
    url = `https://${window.location.hostname}`
  }
  return `${url}/v2/builder/${pageId}`
}

const convertedTimeStamp = date => {
  const dateUpdated = date.seconds * 1000 + date.nanoseconds / 1e6
  return moment(dateUpdated).toDate()
}

const filterUsers = activeUsers => {
  return activeUsers?.filter(user => {
    const dateUpdated = convertedTimeStamp(user.date_update)
    return (
      user.id !== store.state.user.user.id &&
      !moment(moment(dateUpdated).toDate()).isBefore(
        moment().subtract(15, 'minutes')
      )
    )
  })
}

watch(
  () => variationPage.value,
  newValue => {
    if (variationPageExists.value && creatingVariation.value) {
      creatingVariation.value = false
      window.location.href = getBuilderUrl(newValue)
    }
  }
)
</script>
<template>
  <div class="mt-4 flex justify-between" id="steps-in-overview">
    <div id="funnel-page">
      <FunnelPageCard
        v-if="controlPageExists"
        :funnelIsWebsite="funnelIsWebsite"
        :importingFunnelStep="importingFunnelStep"
        :stepId="stepId"
        :domainId="funnel.domainId"
        :funnelId="funnel._id"
        :funnelDomain="funnelDomain"
        :cloningControlPage="cloningControlPage"
        :locationId="currentLocationId"
        pageType="Control"
        :pageDetails="controlPage"
        :funnelStep="funnelStep"
        :importingPageIndex="importingPageIndex"
        tagType="info"
        :controlPage="controlPage"
        :variationPage="variationPage"
        :controlPageViewers="controlPageViewers"
        :variationPageViewers="variationPageViewers"
      />
    </div>
    <FunnelSplitTest
      :variationPageExists="variationPageExists"
      :funnelStep="funnelStep"
      :route="route"
      :funnel="funnel"
      :controlPage="controlPage"
      :variationPage="variationPage"
      :funnelDomain="funnelDomain"
    />
    <div id="funnel-page">
      <FunnelPageCard
        :funnelIsWebsite="funnelIsWebsite"
        :stepId="stepId"
        :cloningControlPage="cloningControlPage"
        :funnelId="funnel._id"
        pageType="Variation"
        :domainId="funnel.domainId"
        :funnelDomain="funnelDomain"
        :locationId="currentLocationId"
        :creatingVariation="creatingVariation"
        :pageDetails="variationPage"
        :importingFunnelStep="importingFunnelStep"
        :funnelStep="funnelStep"
        :importingPageIndex="importingPageIndex"
        :controlPage="controlPage"
        :variationPage="variationPage"
        :tagType="!variationPageExists ? 'default' : 'success'"
        :variationPageViewers="variationPageViewers"
      />
    </div>
  </div>
</template>
<style>
#steps-in-overview .n-tag.n-tag--round {
  border-radius: 3px;
}
@media (min-width: 992px) {
  #funnel-page {
    -webkit-box-flex: 0;
    -ms-flex: 0 0 30.33333%;
    flex: 0 0 30.33333%;
    max-width: 30.33333%;
  }
}
</style>
