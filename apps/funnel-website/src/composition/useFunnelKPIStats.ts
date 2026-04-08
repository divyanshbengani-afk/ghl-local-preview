import { ref, computed } from 'vue'
import { useVueI18n } from '@/plugin/vue-i18n'

export type PerfPeriod = 7 | 14 | 30 | 90

export interface KPIStat {
  label: string
  value: string
  rawValue: number
  prevValue: number
  delta: number
  deltaDirection: 'up' | 'down' | 'neutral'
  suffix?: string
}

export interface KPIData {
  visitors: KPIStat
  optins: KPIStat
  convRate: KPIStat
  avgTime: KPIStat
  topSource: { name: string; pct: number }
}

const formatAvgTime = (ms: number): string => {
  const totalSeconds = Math.floor(ms / 1000)
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  return `${minutes}m ${seconds.toString().padStart(2, '0')}s`
}

const calcDelta = (current: number, prev: number): number => {
  if (prev === 0) return 0
  return Math.round(((current - prev) / prev) * 1000) / 10
}

const deltaDirection = (delta: number): 'up' | 'down' | 'neutral' => {
  if (delta > 0) return 'up'
  if (delta < 0) return 'down'
  return 'neutral'
}

interface MockPeriodData {
  visitorsRaw: number
  visitorsPrev: number
  optinsRaw: number
  optinsPrev: number
  convRateRaw: number
  convRatePrev: number
  avgTimeMs: number
  avgTimeMsPrev: number
  topSourceName: string
  topSourcePct: number
}

const MOCK_DATA: Record<PerfPeriod, MockPeriodData> = {
  30: {
    visitorsRaw: 2140,
    visitorsPrev: 2432,
    optinsRaw: 680,
    optinsPrev: 739,
    convRateRaw: 31.8,
    convRatePrev: 36.8,
    avgTimeMs: 182000,
    avgTimeMsPrev: 164000,
    topSourceName: 'Google / Organic',
    topSourcePct: 38,
  },
  7: {
    visitorsRaw: 480,
    visitorsPrev: 510,
    optinsRaw: 156,
    optinsPrev: 163,
    convRateRaw: 32.5,
    convRatePrev: 32.0,
    avgTimeMs: 168000,
    avgTimeMsPrev: 158000,
    topSourceName: 'Facebook Ads',
    topSourcePct: 42,
  },
  14: {
    visitorsRaw: 1020,
    visitorsPrev: 1100,
    optinsRaw: 328,
    optinsPrev: 351,
    convRateRaw: 32.2,
    convRatePrev: 31.9,
    avgTimeMs: 175000,
    avgTimeMsPrev: 162000,
    topSourceName: 'Google / Organic',
    topSourcePct: 36,
  },
  90: {
    visitorsRaw: 6420,
    visitorsPrev: 5980,
    optinsRaw: 2040,
    optinsPrev: 1890,
    convRateRaw: 31.8,
    convRatePrev: 31.6,
    avgTimeMs: 190000,
    avgTimeMsPrev: 177000,
    topSourceName: 'Google / Organic',
    topSourcePct: 40,
  },
}

const buildKPIData = (
  mockData: MockPeriodData,
  t: ReturnType<typeof useVueI18n>
): KPIData => {
  const visitorsDelta = calcDelta(mockData.visitorsRaw, mockData.visitorsPrev)
  const optinsDelta = calcDelta(mockData.optinsRaw, mockData.optinsPrev)
  const convDelta = calcDelta(mockData.convRateRaw, mockData.convRatePrev)
  const avgTimeDelta = calcDelta(mockData.avgTimeMs, mockData.avgTimeMsPrev)

  return {
    visitors: {
      label: t('kpi.visitors'),
      value: mockData.visitorsRaw.toLocaleString(),
      rawValue: mockData.visitorsRaw,
      prevValue: mockData.visitorsPrev,
      delta: visitorsDelta,
      deltaDirection: deltaDirection(visitorsDelta),
    },
    optins: {
      label: t('kpi.optins'),
      value: mockData.optinsRaw.toLocaleString(),
      rawValue: mockData.optinsRaw,
      prevValue: mockData.optinsPrev,
      delta: optinsDelta,
      deltaDirection: deltaDirection(optinsDelta),
    },
    convRate: {
      label: t('kpi.convRate'),
      value: `${mockData.convRateRaw}`,
      rawValue: mockData.convRateRaw,
      prevValue: mockData.convRatePrev,
      delta: convDelta,
      deltaDirection: deltaDirection(convDelta),
      suffix: '%',
    },
    avgTime: {
      label: t('kpi.avgTime'),
      value: formatAvgTime(mockData.avgTimeMs),
      rawValue: mockData.avgTimeMs,
      prevValue: mockData.avgTimeMsPrev,
      delta: avgTimeDelta,
      deltaDirection: deltaDirection(avgTimeDelta),
      suffix: '',
    },
    topSource: {
      name: mockData.topSourceName,
      pct: mockData.topSourcePct,
    },
  }
}

export const useFunnelKPIStats = () => {
  const t = useVueI18n()

  const period = ref<PerfPeriod>(30)
  const loading = ref<boolean>(false)
  const kpiData = ref<KPIData | null>(null)

  const formatDeltaDisplay = (stat: KPIStat): string => {
    const sign = stat.delta > 0 ? '+' : stat.delta < 0 ? '\u2212' : ''
    const absVal = Math.abs(stat.delta)
    return `${sign}${absVal}% ${t('kpi.vsPrev')}`
  }

  const fetchKPIStats = async (funnelId: string): Promise<void> => {
    loading.value = true
    try {
      // Simulate async API call with mock data
      await new Promise<void>(resolve => setTimeout(resolve, 0))
      const mockData = MOCK_DATA[period.value]
      kpiData.value = buildKPIData(mockData, t)
    } finally {
      loading.value = false
    }
  }

  const setPeriod = (p: PerfPeriod): void => {
    period.value = p
  }

  const aiSummaryText = computed<string>(() => {
    if (!kpiData.value) return ''
    const { visitors, optins, convRate, avgTime, topSource } = kpiData.value
    const convDeltaLabel =
      convRate.deltaDirection === 'up'
        ? t('kpi.ai.improved')
        : convRate.deltaDirection === 'down'
        ? t('kpi.ai.declined')
        : t('kpi.ai.held_steady')
    return t('kpi.ai.summary', {
      visitors: visitors.value,
      optins: optins.value,
      convRate: `${convRate.value}%`,
      convDelta: formatDeltaDisplay(convRate),
      avgTime: avgTime.value,
      topSource: topSource.name,
      topSourcePct: `${topSource.pct}%`,
      convPerf: convDeltaLabel,
    })
  })

  const alertText = computed<string | null>(() => {
    if (!kpiData.value) return null
    if (kpiData.value.convRate.rawValue < 33) {
      return t('kpi.alert.lowConvRate', {
        rate: `${kpiData.value.convRate.value}%`,
      })
    }
    return null
  })

  return {
    period,
    loading,
    kpiData,
    setPeriod,
    fetchKPIStats,
    aiSummaryText,
    alertText,
  }
}
