import androidIcon from '@/assets/img/browser-icons/android.png'
import chromeIcon from '@/assets/img/browser-icons/chrome.png'
import DuckDuckGoIcon from '@/assets/img/browser-icons/DuckDuckGo.png'
import edgeIcon from '@/assets/img/browser-icons/edge.png'
import facebookIcon from '@/assets/img/browser-icons/facebook.png'
import firefoxIcon from '@/assets/img/browser-icons/firefox.png'
import googleIcon from '@/assets/img/browser-icons/google.png'
import instagramIcon from '@/assets/img/browser-icons/instagram.png'
import LinkedInIcon from '@/assets/img/browser-icons/linkedin.png'
import operaIcon from '@/assets/img/browser-icons/opera.png'
import safariIcon from '@/assets/img/browser-icons/safari.png'
import SamsungInternetIcon from '@/assets/img/browser-icons/samsungInternet.png'
import tikTokIcon from '@/assets/img/browser-icons/tiktok.png'
import webkitIcon from '@/assets/img/browser-icons/webkit.png'

const browserIcons = {
  chrome: chromeIcon,
  firefox: firefoxIcon,
  safari: safariIcon,
  facebook: facebookIcon,
  instagram: instagramIcon,
  tiktok: tikTokIcon,
  google: googleIcon,
  edge: edgeIcon,
  opera: operaIcon,
  webkit: webkitIcon,
  duckduckgo: DuckDuckGoIcon,
  samsung: SamsungInternetIcon,
  linkedin: LinkedInIcon,
  android: androidIcon,
}

export const getBrowserIcon = browserName => {
  if (!browserName) return null

  const lowerCaseName = browserName.toLowerCase()

  const matchedKey = Object.keys(browserIcons).find(key =>
    lowerCaseName.includes(key)
  )

  return matchedKey ? browserIcons[matchedKey] : null
}
