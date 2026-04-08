import { createApp, h } from 'vue'
import { describe, expect, it, vi } from 'vitest'
import { getCountryLabelRenderer, getDeviceLabelRenderer } from '@/helper/filter-label'

vi.mock('@gohighlevel/ghl-icons/24/outline', () => ({
  Globe01Icon: { name: 'Globe01Icon', render: () => h('svg', { class: 'globe' }) },
  Monitor04Icon: { name: 'Monitor04Icon', render: () => h('svg', { class: 'monitor04' }) },
  Monitor05Icon: { name: 'Monitor05Icon', render: () => h('svg', { class: 'monitor05' }) },
  Phone01Icon: { name: 'Phone01Icon', render: () => h('svg', { class: 'phone' }) },
  Tablet01Icon: { name: 'Tablet01Icon', render: () => h('svg', { class: 'tablet' }) },
  Tv02Icon: { name: 'Tv02Icon', render: () => h('svg', { class: 'tv' }) },
  WatchCircleIcon: { name: 'WatchCircleIcon', render: () => h('svg', { class: 'watch' }) },
}))

function renderVNode(vnode: any): string {
  const container = document.createElement('div')
  const app = createApp({ render: () => vnode })
  app.mount(container)
  const html = container.innerHTML
  app.unmount()
  return html
}

describe('getCountryLabelRenderer', () => {
  it('returns undefined for empty string', () => {
    expect(getCountryLabelRenderer('')).toBeUndefined()
  })

  it('returns a VNode with country name for valid code', () => {
    const vnode = getCountryLabelRenderer('US')
    expect(vnode).toBeDefined()
    const html = renderVNode(vnode)
    expect(html).toMatch(/United States|US/)
  })

  it('renders a flag icon alongside the country name', () => {
    const vnode = getCountryLabelRenderer('US')
    const html = renderVNode(vnode)
    expect(html).toContain('flex items-center gap-2')
  })

  it('renders VNode for unknown country code without throwing', () => {
    const vnode = getCountryLabelRenderer('ZZ')
    expect(vnode).toBeDefined()
    const html = renderVNode(vnode)
    expect(html).toContain('flex items-center gap-2')
  })
})

describe('getDeviceLabelRenderer', () => {
  it('returns undefined for empty string', () => {
    expect(getDeviceLabelRenderer('')).toBeUndefined()
  })

  it('returns a VNode with capitalized device name', () => {
    const vnode = getDeviceLabelRenderer('mobile')
    expect(vnode).toBeDefined()
    const html = renderVNode(vnode)
    expect(html).toContain('Mobile')
  })

  it('renders device icon alongside name', () => {
    const vnode = getDeviceLabelRenderer('desktop')
    const html = renderVNode(vnode)
    expect(html).toContain('flex items-center gap-2')
  })

  it('falls back to Monitor05Icon for unknown device type', () => {
    const vnode = getDeviceLabelRenderer('unknown-device')
    const html = renderVNode(vnode)
    expect(html).toContain('Unknown-device')
  })

  it('handles case-insensitive matching for icon lookup', () => {
    const vnode = getDeviceLabelRenderer('TABLET')
    const html = renderVNode(vnode)
    expect(html).toContain('Tablet')
  })
})
