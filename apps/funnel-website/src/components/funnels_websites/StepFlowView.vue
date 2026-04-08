<script setup lang="ts">
// External Imports
import { useVueI18n } from '@/plugin/vue-i18n'
import { useStepFlowView } from '@/composition/useStepFlowView'
import { Step } from '@/service/FunnelService'
import { computed, onMounted, onUnmounted, ref, watch } from 'vue'

// Type Definitions
interface Props {
  steps: Step[]
}

// Props
const props = defineProps<Props>()

// State
const t = useVueI18n()
const viewportRef = ref<HTMLElement | null>(null)
const isPanningActive = ref(false)
const panStart = ref({ x: 0, y: 0 })
const panOffset = ref({ x: 0, y: 0 })

const {
  zoom,
  nodes,
  edges,
  buildFlow,
  zoomIn,
  zoomOut,
  resetZoom,
  getEdgePath,
} = useStepFlowView()

// Computed
const canvasStyle = computed(() => {
  return `transform: scale(${zoom.value / 100}) translate(${panOffset.value.x}px, ${panOffset.value.y}px); transform-origin: top left; position: relative;`
})

const canvasWidth = computed(() => {
  if (!nodes.value.length) return 1000
  const maxX = Math.max(...nodes.value.map(n => n.x + n.width))
  return maxX + 120
})

const canvasHeight = computed(() => {
  if (!nodes.value.length) return 600
  const maxY = Math.max(...nodes.value.map(n => n.y + n.height))
  return maxY + 120
})

// Pan handlers
const onMouseDown = (e: MouseEvent) => {
  if (e.button !== 0) return
  isPanningActive.value = true
  panStart.value = { x: e.clientX - panOffset.value.x, y: e.clientY - panOffset.value.y }
}
const onMouseMove = (e: MouseEvent) => {
  if (!isPanningActive.value) return
  panOffset.value = {
    x: e.clientX - panStart.value.x,
    y: e.clientY - panStart.value.y,
  }
}
const onMouseUp = () => { isPanningActive.value = false }

onMounted(() => {
  buildFlow(props.steps)
  document.addEventListener('mouseup', onMouseUp)
})

onUnmounted(() => {
  document.removeEventListener('mouseup', onMouseUp)
})

watch(() => props.steps, (newSteps) => { buildFlow(newSteps) }, { deep: true })
</script>

<template>
  <div class="w-full">
    <!-- Toolbar -->
    <div class="flex items-center gap-3 mb-3">
      <span class="text-xs font-semibold text-gray-500">{{ t('steps.flowView') }}</span>
      <span class="text-xs text-gray-400">{{ t('steps.flowViewDragHint') }}</span>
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
          @click="resetZoom"
        >{{ t('steps.fit') }}</button>
      </div>
    </div>

    <!-- Viewport -->
    <div
      ref="viewportRef"
      class="w-full overflow-hidden bg-[#f8f9fb] border border-gray-200 rounded-xl relative"
      style="height: 480px; cursor: grab;"
      :style="isPanningActive ? 'cursor: grabbing;' : 'cursor: grab;'"
      @mousedown="onMouseDown"
      @mousemove="onMouseMove"
    >
      <!-- Dot grid background -->
      <svg
        class="absolute inset-0 w-full h-full pointer-events-none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern id="dot-grid" x="0" y="0" width="24" height="24" patternUnits="userSpaceOnUse">
            <circle cx="1" cy="1" r="1" fill="#e5e7eb" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#dot-grid)" />
      </svg>

      <!-- Canvas -->
      <div
        :style="canvasStyle"
        :class="['absolute top-0 left-0', isPanningActive ? 'select-none' : '']"
      >
        <!-- SVG edges layer -->
        <svg
          :width="canvasWidth"
          :height="canvasHeight"
          class="absolute top-0 left-0 overflow-visible pointer-events-none"
        >
          <defs>
            <marker
              id="arrowhead"
              markerWidth="8"
              markerHeight="8"
              refX="6"
              refY="3"
              orient="auto"
            >
              <path d="M0,0 L0,6 L8,3 z" fill="#9ca3af" />
            </marker>
          </defs>
          <path
            v-for="edge in edges"
            :key="edge.id"
            :d="getEdgePath(
              nodes.find(n => n.stepId === edge.fromId),
              nodes.find(n => n.stepId === edge.toId)
            )"
            fill="none"
            :stroke="edge.type === 'split' ? '#a78bfa' : '#9ca3af'"
            stroke-width="2"
            :stroke-dasharray="edge.type === 'split' ? '5 3' : 'none'"
            marker-end="url(#arrowhead)"
          />
        </svg>

        <!-- Step nodes -->
        <div
          v-for="node in nodes"
          :key="node.id"
          class="absolute bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden select-none"
          :style="`left: ${node.x}px; top: ${node.y}px; width: ${node.width}px;`"
        >
          <!-- Node header -->
          <div class="bg-blue-600 px-3 py-2 flex items-center gap-2">
            <div class="w-2 h-2 rounded-full bg-white/60 shrink-0" />
            <div class="min-w-0">
              <p class="text-white text-xs font-semibold truncate">{{ node.name }}</p>
              <p v-if="node.hasVariant" class="text-blue-200 text-[10px]">{{ node.variantLabel }}</p>
            </div>
          </div>

          <!-- Step URL -->
          <div class="px-3 py-2 border-b border-gray-100">
            <p class="text-gray-400 text-[10px] truncate font-mono">{{ node.url || '/step-url' }}</p>
          </div>

          <!-- Traffic indicator -->
          <div v-if="node.trafficPct !== undefined" class="px-3 py-2">
            <div class="flex items-center justify-between mb-1">
              <span class="text-[10px] text-gray-500">{{ t('steps.traffic') }}</span>
              <span class="text-[10px] font-semibold text-gray-700">{{ node.trafficPct }}%</span>
            </div>
            <div class="w-full bg-gray-100 rounded-full h-1">
              <div
                class="bg-blue-500 h-1 rounded-full transition-all"
                :style="`width: ${node.trafficPct}%`"
              />
            </div>
          </div>
        </div>
      </div>

      <!-- Empty state -->
      <div
        v-if="!nodes.length"
        class="absolute inset-0 flex flex-col items-center justify-center text-gray-400"
      >
        <p class="text-sm">{{ t('steps.noStepsToShow') }}</p>
      </div>
    </div>
  </div>
</template>
