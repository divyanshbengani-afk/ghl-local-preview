export const getDiff = (count, previousCount): string | number => {
  if (previousCount === 0) {
    if (count === 0) return 0
    else return 'Infinite'
  }
  return Math.round(((count - previousCount) / previousCount) * 100)
}

export const upOrDown = (diff: number | string) => {
  if (typeof diff === 'string') {
    return true
  } else if (typeof diff === 'number') {
    return diff > 0
  } else {
    return false
  }
}

export const formatCount = value => {
  if (value == null) return '-'
  const formatted = Intl.NumberFormat('en-US', {
    notation: 'compact',
    maximumFractionDigits: 1,
  }).format(value)
  return formatted?.trim()
}

export const formatBrowserName = (browserName: string): string => {
  if (browserName?.toLowerCase() === 'mobile safari') {
    return 'Safari iOS'
  }
  return browserName
}

export const getFormattedPercentage = (
  value: string | number,
  totalCount: number
): string => {
  if (totalCount === 0) return '0'
  const percentage = (Number(value) / Number(totalCount)) * 100
  return parseFloat(percentage.toFixed(1)).toString()
}
