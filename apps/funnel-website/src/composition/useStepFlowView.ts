import { ref, computed, onUnmounted } from 'vue'
import { Step } from '@/service/FunnelService'

export interface FlowNode {
  id: string
  stepId: string
  name: string
  url: string
  x: number
  y: number
  width: number
  height: number
  type: 'step'
  hasVariant: boolean
  variantLabel?: string
  variantBg?: string
  trafficPct?: number
}

export interface FlowEdge {
  id: string
  fromId: string
  toId: string
  type: 'sequential' | 'split'
}

const NODE_WIDTH = 200
const NODE_HEIGHT = 120
const VERTICAL_GAP = 200
const HORIZONTAL_GAP = 240
const CANVAS_CENTER_X = 400
const ZOOM_STEP = 10
const ZOOM_MAX = 200
const ZOOM_MIN = 30
const ZOOM_DEFAULT = 100

export const useStepFlowView = () => {
  const zoom = ref<number>(ZOOM_DEFAULT)
  const isPanning = ref<boolean>(false)
  const nodes = ref<FlowNode[]>([])
  const edges = ref<FlowEdge[]>([])

  const canvasStyle = computed<string>(() => {
    const scale = zoom.value / 100
    return `transform: scale(${scale}); transform-origin: top center;`
  })

  const buildFlow = (steps: Step[]): void => {
    const newNodes: FlowNode[] = []
    const newEdges: FlowEdge[] = []

    // Group steps — sequential steps go top-to-bottom; split variants
    // within the same logical step spread left-to-right on the same Y row.
    // A "split group" is detected when consecutive steps share the same url
    // prefix or when step.split === true.
    interface LayoutRow {
      steps: Step[]
      isSplit: boolean
    }

    const rows: LayoutRow[] = []

    for (let i = 0; i < steps.length; i++) {
      const step = steps[i]
      const prevRow = rows[rows.length - 1]

      // A step belongs to the current split row if the previous step has
      // split === true and they are in the same URL group (same base path).
      const isVariantOfPrev =
        prevRow &&
        prevRow.isSplit &&
        prevRow.steps.length > 0 &&
        step.url &&
        prevRow.steps[0].url &&
        step.url.replace(/-v\d+$/, '') ===
          prevRow.steps[0].url.replace(/-v\d+$/, '')

      if (isVariantOfPrev) {
        prevRow.steps.push(step)
      } else {
        rows.push({ steps: [step], isSplit: !!step.split })
      }
    }

    rows.forEach((row, rowIndex) => {
      const y = rowIndex * VERTICAL_GAP

      if (row.isSplit && row.steps.length > 1) {
        // Center the split variants horizontally
        const totalWidth =
          row.steps.length * NODE_WIDTH +
          (row.steps.length - 1) * (HORIZONTAL_GAP - NODE_WIDTH)
        const startX = CANVAS_CENTER_X - totalWidth / 2

        row.steps.forEach((step, stepIndex) => {
          const x = startX + stepIndex * HORIZONTAL_GAP
          const node: FlowNode = {
            id: `node-${step.id}`,
            stepId: step.id,
            name: step.name,
            url: step.url ?? '',
            x,
            y,
            width: NODE_WIDTH,
            height: NODE_HEIGHT,
            type: 'step',
            hasVariant: true,
            variantLabel:
              stepIndex === 0 ? 'Control' : `Variant ${stepIndex}`,
            variantBg: stepIndex === 0 ? '#e0f2fe' : '#fce7f3',
            trafficPct: step.controlTraffic,
          }
          newNodes.push(node)

          // All variants connect from the parent row's last sequential node
          if (rowIndex > 0) {
            const prevRowLastStep = rows[rowIndex - 1].steps[0]
            newEdges.push({
              id: `edge-${prevRowLastStep.id}-${step.id}`,
              fromId: `node-${prevRowLastStep.id}`,
              toId: `node-${step.id}`,
              type: 'split',
            })
          }
        })
      } else {
        const step = row.steps[0]
        const x = CANVAS_CENTER_X - NODE_WIDTH / 2
        const node: FlowNode = {
          id: `node-${step.id}`,
          stepId: step.id,
          name: step.name,
          url: step.url ?? '',
          x,
          y,
          width: NODE_WIDTH,
          height: NODE_HEIGHT,
          type: 'step',
          hasVariant: false,
          trafficPct: step.controlTraffic,
        }
        newNodes.push(node)

        if (rowIndex > 0) {
          const prevRow = rows[rowIndex - 1]
          prevRow.steps.forEach(prevStep => {
            newEdges.push({
              id: `edge-${prevStep.id}-${step.id}`,
              fromId: `node-${prevStep.id}`,
              toId: `node-${step.id}`,
              type: 'sequential',
            })
          })
        }
      }
    })

    nodes.value = newNodes
    edges.value = newEdges
  }

  const zoomIn = (): void => {
    zoom.value = Math.min(zoom.value + ZOOM_STEP, ZOOM_MAX)
  }

  const zoomOut = (): void => {
    zoom.value = Math.max(zoom.value - ZOOM_STEP, ZOOM_MIN)
  }

  const resetZoom = (): void => {
    zoom.value = ZOOM_DEFAULT
  }

  const fitToScreen = (): void => {
    if (nodes.value.length === 0) {
      zoom.value = ZOOM_DEFAULT
      return
    }
    const allY = nodes.value.map(n => n.y + n.height)
    const allX = nodes.value.map(n => n.x + n.width)
    const maxY = Math.max(...allY)
    const maxX = Math.max(...allX)
    // Assume a default viewport of 1024 x 768 for fit calculation
    const viewportW = 1024
    const viewportH = 768
    const scaleX = viewportW / (maxX + 40)
    const scaleY = viewportH / (maxY + 40)
    const fitScale = Math.min(scaleX, scaleY, 1)
    zoom.value = Math.max(
      Math.min(Math.round(fitScale * 100), ZOOM_MAX),
      ZOOM_MIN
    )
  }

  const getEdgePath = (from: FlowNode, to: FlowNode): string => {
    // Start at bottom-center of from node
    const x1 = from.x + from.width / 2
    const y1 = from.y + from.height
    // End at top-center of to node
    const x2 = to.x + to.width / 2
    const y2 = to.y
    // Control points for a smooth cubic bezier
    const cpY1 = y1 + (y2 - y1) * 0.4
    const cpY2 = y2 - (y2 - y1) * 0.4
    return `M ${x1} ${y1} C ${x1} ${cpY1}, ${x2} ${cpY2}, ${x2} ${y2}`
  }

  onUnmounted((): void => {
    nodes.value = []
    edges.value = []
    zoom.value = ZOOM_DEFAULT
    isPanning.value = false
  })

  return {
    zoom,
    isPanning,
    nodes,
    edges,
    canvasStyle,
    buildFlow,
    zoomIn,
    zoomOut,
    resetZoom,
    fitToScreen,
    getEdgePath,
  }
}
