<script lang="ts" setup>
import { StatsAdapterFactory } from '@/factory/StatsAdapterFactory'
import { useVueI18n } from '@/plugin/vue-i18n'
import { useFilters } from '@/store'
import { UISpin } from '@platform-ui/ghl-ui'
import { debounce } from 'lodash'
import { computed, inject, onMounted, ref, watch } from 'vue'
import { EventType } from '../types'
import BlogTableCard from './Cards/BlogTableCard.vue'
import PieChartCard from './Cards/PieChartCard.vue'
import TopBlogPost from './Cards/TopBlogPost.vue'
import TotalPageViewsCharts from './ChartsTabs/TotalPageViewsCharts.vue'
const filterStore = useFilters()
const store = inject<any>('store')
const t = useVueI18n()
const showPieChart = () => ['page_view', 'sale'].includes(filterStore.tab)
const showTopUserData = () => ['page_view'].includes(filterStore.tab)

// Separate loading states
const isLoadingPieChart = ref(true)

// Separate updating flags
let isUpdatingPieChart = false

const deviceSplitData = ref([])
const topPost = ref([])
const topCategory = ref([])
const blogTypeRatioData = ref([])
const pageViewData = ref(0)
const totalBlogSites = ref(0)
const totalBlogPosts = ref(0)
const blogLinkAnalyticsTable = ref([])
const authorLinkAnalyticsTable = ref([])
const importRatioHasData = ref(false)
const getPieChartData = async () => {
  if (isUpdatingPieChart || !showPieChart()) return

  try {
    isUpdatingPieChart = true
    isLoadingPieChart.value = true
    importRatioHasData.value = false

    const dateFilters = filterStore.getDateFilters
    const params = {
      eventType: filterStore.tab as EventType,
      locationId: store?.state?.locations?.currentLocation?.id,
      entityId: filterStore.entityId,
      fromDate: dateFilters.current.start,
      toDate: dateFilters.current.end,
      type: filterStore.type,
    }

    const service = StatsAdapterFactory(filterStore.type)

    // Execute all requests in parallel for better performance
    const [
      deviceSplitResponse,
      topCategoryAndPost,
      blogTypeRatio,
      blogStats,
      blogLinkAnalyticsData,
      blogAuthorData,
    ] = await Promise.all([
      service.getDeviceSplit(params),
      service.getTopCategoryAndPost(params),
      service.getBlogTypeRatio(params),
      service.getBlogStats(store?.state?.locations?.currentLocation?.id),
      service.getBlogLinkAnalytics({
        eventType: 'blog_link_click',
        locationId: store?.state?.locations?.currentLocation?.id,
        funnelId: filterStore.entityId,
        fromDate: dateFilters.current.start,
        toDate: dateFilters.current.end,
        type: filterStore.type,
      }),
      service.getBlogAuthor(store?.state?.locations?.currentLocation?.id),
    ])

    if (blogLinkAnalyticsData && blogAuthorData) {
      const { blogLinkAnalytics, authorLinkAnalytics } = blogLinkAnalyticsData
      blogLinkAnalyticsTable.value = blogLinkAnalytics.map(item => ({
        name: item.redirectUrl,
        count: parseInt(item.url_count),
      }))
      authorLinkAnalyticsTable.value = authorLinkAnalytics.map(item => {
        const authorId = item.redirectUrl.split('/').slice(-1)?.[0]
        const imageUrl = blogAuthorData?.authors?.find(
          author => author._id === authorId
        )?.imageUrl

        return {
          name: item.actionText,
          count: parseInt(item.url_count),
          image: imageUrl || null,
        }
      })
    }

    if (blogStats) {
      totalBlogSites.value = blogStats.uniqueBlogCount
      totalBlogPosts.value = blogStats.totalBlogPosts
    }

    // Process device split data
    if (deviceSplitResponse) {
      deviceSplitData.value = deviceSplitResponse.deviceSplit || []
    }

    // Process top posts data
    if (topCategoryAndPost?.blogPostStats) {
      topPost.value = topCategoryAndPost.blogPostStats.map(post => ({
        name: post.title,
        value: post.viewCount || 0,
        image: post.imageUrl || '',
      }))
    }

    // Process category data
    if (topCategoryAndPost?.categoryStats) {
      topCategory.value = topCategoryAndPost.categoryStats.map(category => ({
        name: category.label,
        value: category.totalViewCount || 0,
      }))
    }

    // Store blog type ratio data for potential future use
    if (blogTypeRatio) {
      blogTypeRatioData.value = Object.entries(blogTypeRatio.countByType).map(
        ([type, count]) => {
          if (parseInt(count) > 0) {
            importRatioHasData.value = true
          }
          return {
            name: type,
            value: count,
          }
        }
      )
    }
  } catch (e) {
    console.error('Failed to get pie chart data:', e)
    deviceSplitData.value = []
    topPost.value = []
    topCategory.value = []
  } finally {
    isLoadingPieChart.value = false
    isUpdatingPieChart = false
  }
}

// Update the watch function to check both updating flags
watch(
  [
    () => filterStore.start,
    () => filterStore.end,
    () => filterStore.tab,
    () => filterStore.type,
    () => filterStore.entityId,
  ],
  debounce(() => {
    if (!isUpdatingPieChart) {
      getPieChartData()
    }
  }, 100),
  { deep: true }
)

const metrics = computed(() => {
  return [
    {
      id: 'blogs-list_metrics-total',
      title: t('page_view'),
      count: pageViewData.value,
    },
    {
      id: 'blogs-list_metrics-published',
      title: t('noOfPublishedBlogSites'),
      count: totalBlogSites.value,
    },
    {
      id: 'blogs-list_metrics-visitors',
      title: t('noOfPublishedPosts'),
      count: totalBlogPosts.value,
    },
  ]
})

const getPageViewData = (data: any) => {
  const pageViewItem = data.find(item => item.name === 'Page Views')
  if (pageViewItem) {
    pageViewData.value = pageViewItem.data.reduce(
      (sum: number, value: number) => sum + value,
      0
    )
  }
}

onMounted(() => {
  getPieChartData()
})
</script>
<template>
  <div class="flex flex-col gap-6">
    <div class="flex flex-col gap-6 mt-4">
      <div>
        <div
          class="grid grid-cols-3 grid-rows-1 justify-between gap-4 gap-[56px]"
        >
          <div
            v-for="metric in metrics"
            :key="metric.id"
            class="pill-card flex items-center justify-start gap-5 rounded-lg border-[1px] border-gray-100 bg-white p-6 shadow-sm"
          >
            <div class="flex flex-col">
              <span class="text-sm font-medium text-gray-600">{{
                metric.title
              }}</span>
              <span class="text-4xl font-semibold">
                <span>
                  <UISpin v-if="isLoadingPieChart" class="mt-2" size="small" />
                  <span v-else class="text-gray-900 text-4xl font-semibold">
                    {{ metric.count }}</span
                  >
                </span>
              </span>
            </div>
          </div>
        </div>
      </div>
      <TotalPageViewsCharts
        :cardName="t(filterStore.tabName)"
        :assetType="filterStore.type"
        @pageView="getPageViewData"
      ></TotalPageViewsCharts>
      <BlogTableCard
        v-if="blogLinkAnalyticsTable.length > 0"
        :header="t('noOfClicksOnLinks')"
        :showIcon="false"
        :columnNames="[]"
        :showProgress="true"
        :tableData="blogLinkAnalyticsTable"
        :dataLoading="isLoadingPieChart"
        assetType="blog"
      />
      <TopBlogPost
        v-if="topPost.length > 0"
        :header="t('topPerformingBlogPosts')"
        :showIcon="true"
        :columnNames="[t('blogPosts'), t('users')]"
        :showProgress="true"
        :tableData="topPost"
        :dataLoading="isLoadingPieChart"
        assetType="blog"
      />
    </div>
    <div class="grid grid-cols-2 gap-4">
      <PieChartCard
        v-if="deviceSplitData.length > 0"
        :cardName="t('deviceBreakdown')"
        :pieChartData="deviceSplitData"
        :loading="isLoadingPieChart"
        :legendHeader="t('devices')"
        :showTooltip="true"
        :showLegend="false"
        assetType="blog"
      >
      </PieChartCard>
      <PieChartCard
        v-if="topCategory.length > 0"
        :cardName="t('postVisitsByCategory')"
        :pieChartData="topCategory"
        :loading="isLoadingPieChart"
        :legendHeader="t('devices')"
        :showTooltip="true"
        :showLegend="false"
        assetType="blog"
      >
      </PieChartCard>
      <BlogTableCard
        v-if="authorLinkAnalyticsTable.length > 0"
        :header="t('authorLinksClicked')"
        :showIcon="true"
        :columnNames="[]"
        :showProgress="true"
        :tableData="authorLinkAnalyticsTable"
        :dataLoading="isLoadingPieChart"
        assetType="blog"
      />
      <PieChartCard
        v-if="importRatioHasData"
        :cardName="t('noOfBlogsImported')"
        :pieChartData="blogTypeRatioData"
        :loading="isLoadingPieChart"
        :legendHeader="t('devices')"
        :showTooltip="true"
        :showLegend="false"
        assetType="blog"
      >
      </PieChartCard>
    </div>
  </div>
</template>

<style scoped>
/* Custom scrollbar styles */
.scrollbar-thin {
  scrollbar-width: thin; /* For Firefox */
  scrollbar-color: #e0e0e0 #f5f5f5; /* Light thumb, very light track */
}

.scrollbar-thin::-webkit-scrollbar {
  width: 8px; /* Adjust scrollbar width */
  height: 8px; /* Adjust scrollbar height for horizontal scrollbars */
}

.scrollbar-thin::-webkit-scrollbar-track {
  background: #f5f5f5; /* Very light gray track */
  border-radius: 4px; /* Rounded corners */
}

.scrollbar-thin::-webkit-scrollbar-thumb {
  background: #e0e0e0; /* Light gray thumb */
  border-radius: 4px; /* Rounded corners */
  transition: background 0.3s ease; /* Smooth transition for hover effect */
}

.scrollbar-thin:hover::-webkit-scrollbar-thumb {
  background: #bdbdbd; /* Slightly darker gray on hover */
}

.scrollbar-thin:active::-webkit-scrollbar-thumb {
  background: #9e9e9e; /* Darker gray when actively scrolling */
}
</style>
