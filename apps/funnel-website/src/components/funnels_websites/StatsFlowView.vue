<script setup lang="ts">
// External Imports
import { useVueI18n } from '@/plugin/vue-i18n'
import { ref, computed, onMounted, onUnmounted } from 'vue'

// Type Definitions
interface StepStat {
  id: string
  name: string
  url: string
  views: number
  optins: number
  convRate: number
  dropoffRate: number
  revenue?: number
}

interface Props {
  steps: StepStat[]
}

// Props
const props = defineProps<Props>()

// State
const t = useVueI18n()
const zoom = ref(100)
const NODE_WIDTH = 220
const NODE_HEIGHT = 110
const H_GAP = 120
const containerRef = ref<HTMLElement | null>(null)

// Computed
const canvasWidth = computed(() => {
  if (!props.steps.length) return 800
  return props.steps.length * NODE_WIDTH + (props.steps.length - 1) * H_GAP + 160
})

const canvasHeight = computed(() => 360)

const canvasStyle = computed(() =>
  `transform: scale(${zoom.value / 100}); transform-origin: top left;`
)

const nodePositions = computed(() =>
  props.steps.map((step, idx) => ({
    ...step,
    x: 80 + idx * (NODE_WIDTH + H_GAP),
    y: 110,
  }))
)

// Edge path between two nodes (horizontal bezier)
const getEdgePath = (fromX: number, fromY: number, toX: number, toY: number): string => {
  const fromRight = fromX + NODE_WIDTH
  const fromMid = fromY + NODE_HEIGHT / 2
  const toMid = toY + NODE_HEIGHT / 2
  const cx1 = fromRight + (toX - fromRight) * 0.5
  const cx2 = fromRight + (toX - fromRight) * 0.5
  return `M ${fromRight} ${fromMid} C ${cx1} ${fromMid}, ${cx2} ${toMid}, ${toX} ${toMid}`
}

const dropoffColor = (rate: number): string => {
  if (rate > 60) return '#ef4444'
  if (rate > 35) return '#f59e0b'
  return '#10b981'
}

// Zoom
const zoomIn = () => { zoom.value = Math.min(zoom.value + 10, 200) }
const zoomOut = () => { zoom.value = Math.max(zoom.value - 10, 30) }
const fitToScreen = () => { zoom.value = 100 }

onUnmounted(() => { /* cleanup */ })
</script>

<template>
  <div class="relative w-full">
    <!-- Toolbar -->
    <div class="flex items-center gap-2 mb-3">
      <span class="text-xs font-semibold text-gray-500">{{ t('stats.flowView') }}</span>
      <span class="text-xs text-gray-400">{{ t('stats.flowViewHint') }}</span>
      <div class="ml-auto flex items-center border border-gray-200 rounded-lg overflow-hidden">
        <button
          class="px-2.5 py-1.5 text-gray-600 hover:bg-gray-50 text-sm font-medium transition-colors border-r border-gray-200"
          @click="zoomOut"
        >−</button>
        <span class="px-3 text-xs text-gray-600 font-semibold min-w-[48px] text-center">{{ zoom }}%</span>
        <button
          class="px-2.5 py-1.5 text-gray-600 hover:bg-gray-50 text-sm font-medium transition-colors border-l border-gray-200"
          @click="zoomIn"
        >+</button>
        <button
          class="px-2.5 py-1.5 text-gray-600 hover:bg-gray-50 text-xs font-medium transition-colors border-l border-gray-200"
          @click="fitToScreen"
        >{{ t('stats.fit') }}</button>
      </div>
    </div>

    <!-- Viewport -->
    <div
      ref="containerRef"
      class="w-full overflow-auto bg-gray-50 border border-gray-200 rounded-xl"
      style="height: 320px;"
    >
      <div :style="`width: ${canvasWidth * (zoom / 100)}px; height: ${canvasHeight * (zoom / 100)}px; position: relative;`">
        <div :style="canvasStyle">
          <svg
            :width="canvasWidth"
            :height="canvasHeight"
            style="position: absolute; top: 0; left: 0; pointer-events: none; overflow: visible;"
          >
            <!-- Edges with drop-off labels -->
            <g v-for="(node, idx) in nodePositions" :key="`edge-${node.id}`">
              <template v-if="idx < nodePositions.length - 1">
                <path
                  :d="getEdgePath(node.x, node.y, nodePositions[idx + 1].x, nodePositions[idx + 1].y)"
                  fill="none"
                  stroke="#d1d5db"
                  stroke-width="2"
                  stroke-dasharray="5 3"
                />
                <!-- Drop-off badge on edge midpoint -->
                <foreignObject
                  :x="node.x + NODE_WIDTH + H_GAP / 2 - 38"
                  :y="node.y + NODE_HEIGHT / 2 - 14"
                  width="76"
                  height="28"
                >
                  <div
                    class="flex flex-col items-center"
                  >
                    <span
                      class="text-xs font-bold px-2 py-0.5 rounded-full"
                      :style="`color: ${dropoffColor(nodePositions[idx + 1].dropoffRate)}; background: ${dropoffColor(nodePositions[idx + 1].dropoffRate)}22;`"
                    >
                      −{{ nodePositions[idx + 1].dropoffRate }}%
                    </span>
                    <span class="text-[9px] text-gray-400">{{ t('stats.dropoff') }}</span>
                  </div>
                </foreignObject>
              </template>
            </g>
          </svg>

          <!-- Step nodes -->
          <div
            v-for="node in nodePositions"
            :key="node.id"
            class="absolute bg-white border border-gray-200 rounded-xl shadow-sm overflow-hidden"
            :style="`left: ${node.x}px; top: ${node.y}px; width: ${NODE_WIDTH}px; height: ${NODE_HEIGHT}px;`"
          >
            <!-- Header -->
            <div class="bg-blue-600 px-3 py-1.5">
              <p class="text-white text-xs font-semibold truncate">{{ node.name }}</p>
              <p class="text-blue-200 text-[10px] truncate">{{ node.url }}</p>
            </div>
            <!-- Metrics grid -->
            <div class="grid grid-cols-3 divide-x divide-gray-100 h-[calc(100%-44px)]">
              <div class="flex flex-col items-center justify-center py-1">
                <span class="text-sm font-bold text-gray-900">{{ node.views.toLocaleString() }}</span>
                <span class="text-[9px] text-gray-400 uppercase tracking-wide">{{ t('stats.views') }}</span>
              </div>
              <div class="flex flex-col items-center justify-center py-1">
                <span class="text-sm font-bold text-gray-900">{{ node.optins.toLocaleString() }}</span>
                <span class="text-[9px] text-gray-400 uppercase tracking-wide">{{ t('stats.optins') }}</span>
              </div>
              <div class="flex flex-col items-center justify-center py-1">
                <span
                  class="text-sm font-bold"
                  :style="`color: ${dropoffColor(100 - node.convRate)}`"
                >{{ node.convRate }}%</span>
                <span class="text-[9px] text-gray-400 uppercase tracking-wide">{{ t('stats.conv') }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
