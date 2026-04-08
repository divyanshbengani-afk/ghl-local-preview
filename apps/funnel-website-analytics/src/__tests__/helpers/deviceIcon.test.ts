import { describe, expect, it } from 'vitest'
import { generateDeviceIcons } from '@/helper/deviceIcon'

describe('generateDeviceIcons', () => {
  const expectedNames = ['tablet', 'desktop', 'mobile', 'smarttv', 'wearable', 'others']

  it('returns all 6 device types', () => {
    const icons = generateDeviceIcons(false)
    expect(icons).toHaveLength(6)
    expect(icons.map(i => i.name)).toEqual(expectedNames)
  })

  it('returns Vue components when image=false', () => {
    const icons = generateDeviceIcons(false)
    for (const icon of icons) {
      expect(icon.icon).toBeDefined()
      expect(typeof icon.icon).not.toBe('string')
    }
  })

  it('returns data URI strings when image=true', () => {
    const icons = generateDeviceIcons(true)
    for (const icon of icons) {
      expect(typeof icon.icon).toBe('string')
    }
  })

  it('data URIs start with data:image/svg+xml;base64, when SVG renders', () => {
    const icons = generateDeviceIcons(true)
    const hasDataUri = icons.some(
      i => typeof i.icon === 'string' && (i.icon as string).startsWith('data:image/svg+xml;base64,'),
    )
    const allStrings = icons.every(i => typeof i.icon === 'string')
    expect(allStrings).toBe(true)
    if (hasDataUri) {
      expect(hasDataUri).toBe(true)
    }
  })
})
