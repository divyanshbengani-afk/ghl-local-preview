import {
  Monitor04Icon,
  Monitor05Icon,
  Phone01Icon,
  Tablet01Icon,
  Tv02Icon,
  WatchCircleIcon,
} from '@gohighlevel/ghl-icons/24/outline'
import { h, render } from 'vue'

// Convert Vue icon component to data URI
const iconComponentToDataUri = (iconComponent: any): string => {
  const container = document.createElement('div')
  const vnode = h(iconComponent, {
    width: 12,
    height: 12,
    style: { color: '#475467' }, // Match your design color
  })
  render(vnode, container)

  const svgElement = container.querySelector('svg')
  if (!svgElement) return ''

  // Get the SVG string
  const svgString = svgElement.outerHTML
  // Convert to data URI
  const base64 = btoa(unescape(encodeURIComponent(svgString)))
  return `data:image/svg+xml;base64,${base64}`
}

// Generate icons on initialization
export const generateDeviceIcons = (image = true) => {
  return [
    {
      name: 'tablet',
      icon: image ? iconComponentToDataUri(Tablet01Icon) : Tablet01Icon,
    },
    {
      name: 'desktop',
      icon: image ? iconComponentToDataUri(Monitor04Icon) : Monitor04Icon,
    },
    {
      name: 'mobile',
      icon: image ? iconComponentToDataUri(Phone01Icon) : Phone01Icon,
    },
    {
      name: 'smarttv',
      icon: image ? iconComponentToDataUri(Tv02Icon) : Tv02Icon,
    },
    {
      name: 'wearable',
      icon: image ? iconComponentToDataUri(WatchCircleIcon) : WatchCircleIcon,
    },
    {
      name: 'others',
      icon: image ? iconComponentToDataUri(Monitor05Icon) : Monitor05Icon,
    },
  ]
}

export const deviceIconImages = generateDeviceIcons()
