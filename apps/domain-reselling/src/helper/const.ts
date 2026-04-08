import { DOMAIN_HUB_CONNECTED_PRODUCT_TYPE } from '@/types/domain-hub'
import { CheckCircleIcon, CurrencyDollarCircleIcon, Dataflow04Icon, ShieldTickIcon, ZapIcon } from '@gohighlevel/ghl-icons/24/outline'
import { CarouselItem } from '@gohighlevel/ghl-ui'

export const PRODUCT_ROUTES = {
  funnel: 'funnel-settings-v2',
  website: 'website-settings-v2',
  store: 'store-settings-v2',
  webinar: 'webinar-settings-v2',
  blog: 'blog-setting',
  [DOMAIN_HUB_CONNECTED_PRODUCT_TYPE.EMAIL_ISV]: 'location-verify-domain',
  [DOMAIN_HUB_CONNECTED_PRODUCT_TYPE.CLIENT_PORTAL]: 'clientportal-domain-setup-memberships',
  [DOMAIN_HUB_CONNECTED_PRODUCT_TYPE.WORDPRESS]: 'wordpress-v2',
  [DOMAIN_HUB_CONNECTED_PRODUCT_TYPE.BRANDED_DOMAIN]: 'company-settings-v2',
}

export const helpLinksForDomainConnect = {
  dns_records_to_not_match:
    'https://help.leadconnectorhq.com/support/solutions/articles/155000004862-troubleshooting-guide-connecting-your-domain#4.-DNS-Records-Do-Not-Match',
  connect_domain: 'https://help.leadconnectorhq.com/support/solutions/articles/155000005273-connecting-your-domain-a-guide',
  video_tutorial:
    'https://help.leadconnectorhq.com/support/solutions/articles/155000005357-domains-complete-overview-and-centralized-management-',
}

export const CHECK_AVAILABLE_TLDS = ['com', 'org', 'net', 'uk', 'co', 'biz', 'co.uk', 'io', 'info', 'cc']

export enum TLD_PURCHASED_VIA {
  DOMAIN_HUB_DETAILS = 'domains-detailed-page',
  PURCHASE_FLOW = 'purchase-flow',
}

/**
 * Available registrar options for domain transfer out
 */
export const REGISTRAR_OPTIONS = [
  { label: 'GoDaddy', value: 'godaddy' },
  { label: 'Namecheap', value: 'namecheap' },
  { label: 'Cloudflare', value: 'cloudflare' },
  { label: 'Bluehost', value: 'bluehost' },
  { label: 'Domain.com', value: 'domain.com' },
  { label: 'Network Solutions', value: 'network_solutions' },
  { label: '1&1 IONOS', value: 'ionos' },
  { label: 'Hover', value: 'hover' },
  { label: 'Gandi', value: 'gandi.net' },
  { label: 'Dynadot', value: 'dynadot' },
  { label: 'Enom', value: 'enom' },
  { label: 'Tucows / OpenSRS', value: 'tucows' },
  { label: 'Name.com', value: 'name.com' },
  { label: 'Register.com', value: 'register.com' },
  { label: 'Alibaba Cloud Domains', value: 'alibaba' },
  { label: 'Porkbun', value: 'porkbun' },
  { label: 'Epik', value: 'epik' },
  { label: 'DreamHost', value: 'dreamhost' },
  { label: 'Hostinger', value: 'hostinger' },
  { label: 'Other', value: 'other' },
]

/**
 * Domain transfer tutorial video URL
 */
export const TRANSFER_IN_VIDEO_URL = 'https://storage.googleapis.com/highlevel-backend.appspot.com/domain/domain-transfer-guide.mp4'

/**
 * Domain transfer help article URL
 */
export const TRANSFER_IN_HELP_ARTICLE_URL =
  'https://help.leadconnectorhq.com/support/solutions/articles/155000006915-domain-transfer-in-overview'

/**
 * Transfer-in tab identifiers
 */
export enum TRANSFER_IN_TAB_ID {
  WHY_TRANSFER = 'why-transfer',
  HOW_IT_WORKS = 'how-it-works',
  FAQS = 'faqs',
}

/**
 * Transfer-in tabs configuration
 */
export const TRANSFER_IN_TABS = [
  {
    id: TRANSFER_IN_TAB_ID.WHY_TRANSFER,
    labelTranslationKey: 'domainTransfer.whyTransferIn',
  },
  {
    id: TRANSFER_IN_TAB_ID.HOW_IT_WORKS,
    labelTranslationKey: 'domainTransfer.transferInTabs.howItWorks',
  },
  {
    id: TRANSFER_IN_TAB_ID.FAQS,
    labelTranslationKey: 'domainTransfer.transferInTabs.faqs',
  },
]

/**
 * Benefits of transferring domain
 */
export const WHY_TRANSFER_BENEFITS = [
  {
    icon: Dataflow04Icon,
    titleKey: 'domainTransfer.transferInTabs.allDomainsUnderOneRoof',
    descriptionKey: 'domainTransfer.transferInTabs.allDomainsUnderOneRoofDescription',
    iconColor: 'text-success-700',
    bgColor: 'bg-success-100',
  },
  {
    icon: CurrencyDollarCircleIcon,
    titleKey: 'domainTransfer.transferInTabs.extraSavings',
    descriptionKey: 'domainTransfer.transferInTabs.extraSavingsDescription',
    iconColor: 'text-success-700',
    bgColor: 'bg-success-100',
  },
  {
    icon: ShieldTickIcon,
    titleKey: 'domainTransfer.transferInTabs.enhancedSecurity',
    descriptionKey: 'domainTransfer.transferInTabs.enhancedSecurityDescription',
    iconColor: 'text-success-700',
    bgColor: 'bg-success-100',
  },
  {
    icon: ZapIcon,
    titleKey: 'domainTransfer.transferInTabs.seamlessConnection',
    descriptionKey: 'domainTransfer.transferInTabs.seamlessConnectionDescription',
    iconColor: 'text-success-700',
    bgColor: 'bg-success-100',
  },
  {
    icon: CheckCircleIcon,
    titleKey: 'domainTransfer.transferInTabs.hassleFreeManagement',
    descriptionKey: 'domainTransfer.transferInTabs.hassleFreeManagementDescription',
    iconColor: 'text-success-700',
    bgColor: 'bg-success-100',
  },
]

/**
 * How domain transfer works steps
 */
export const HOW_IT_WORKS_STEPS = [
  {
    step: 1,
    titleKey: 'domainTransfer.transferInTabs.howItWorksStep1Title',
    descriptionKey: 'domainTransfer.transferInTabs.howItWorksStep1Description',
  },
  {
    step: 2,
    titleKey: 'domainTransfer.transferInTabs.howItWorksStep2Title',
    descriptionKey: 'domainTransfer.transferInTabs.howItWorksStep2Description',
  },
  {
    step: 3,
    titleKey: 'domainTransfer.transferInTabs.howItWorksStep3Title',
    descriptionKey: 'domainTransfer.transferInTabs.howItWorksStep3Description',
  },
]

/**
 * Hassle free transfer points
 */
export const HASSLE_FREE_POINTS = [
  'domainTransfer.transferInTabs.hassleFreePoint1',
  'domainTransfer.transferInTabs.hassleFreePoint2',
  'domainTransfer.transferInTabs.hassleFreePoint3',
]

/**
 * FAQ answer section structure for domain transfer FAQs
 */
export interface FaqAnswerSection {
  type: string
  numeral: string
  textKey: string
  boldTextKey?: string
  bullets?: string[]
  numberedList?: string[]
}

/**
 * FAQ structure for domain transfer FAQs
 */
export interface Faq {
  id: string
  questionKey: string
  answerSections: FaqAnswerSection[]
}

/**
 * Domain transfer FAQs data
 */
export const TRANSFER_IN_FAQS: Faq[] = [
  {
    id: 'faq-1',
    questionKey: 'domainTransfer.transferInTabs.faqWhatIsTransferQuestion',
    answerSections: [
      {
        type: 'roman',
        numeral: 'i',
        textKey: 'domainTransfer.transferInTabs.faqWhatIsTransferAnswer1',
        boldTextKey: 'domainTransfer.transferInTabs.faqWhatIsTransferAnswer1Bold',
      },
      {
        type: 'roman',
        numeral: 'ii',
        textKey: 'domainTransfer.transferInTabs.faqWhatIsTransferAnswer2',
        boldTextKey: 'domainTransfer.transferInTabs.faqWhatIsTransferAnswer2Bold',
      },
    ],
  },
  {
    id: 'faq-2',
    questionKey: 'domainTransfer.transferInTabs.faqDowntimeQuestion',
    answerSections: [
      {
        type: 'roman',
        numeral: 'i',
        textKey: 'domainTransfer.transferInTabs.faqDowntimeAnswer',
        boldTextKey: 'domainTransfer.transferInTabs.faqDowntimeAnswerBold',
      },
    ],
  },
  {
    id: 'faq-3',
    questionKey: 'domainTransfer.transferInTabs.faqTransferFeeQuestion',
    answerSections: [
      {
        type: 'roman',
        numeral: 'i',
        textKey: 'domainTransfer.transferInTabs.faqTransferFeeAnswerIntro',
        boldTextKey: 'domainTransfer.transferInTabs.faqTransferFeeAnswerIntroBold',
        bullets: [
          'domainTransfer.transferInTabs.faqTransferFeeBullet1',
          'domainTransfer.transferInTabs.faqTransferFeeBullet2',
          'domainTransfer.transferInTabs.faqTransferFeeBullet3',
        ],
      },
    ],
  },
  {
    id: 'faq-4',
    questionKey: 'domainTransfer.transferInTabs.faqHowLongQuestion',
    answerSections: [
      {
        type: 'roman',
        numeral: 'i',
        textKey: 'domainTransfer.transferInTabs.faqHowLongAnswerIntro',
        boldTextKey: 'domainTransfer.transferInTabs.faqHowLongAnswerIntroBold',
        numberedList: [
          'domainTransfer.transferInTabs.faqHowLongOption1',
          'domainTransfer.transferInTabs.faqHowLongOption2',
          'domainTransfer.transferInTabs.faqHowLongOption3',
        ],
      },
    ],
  },
]

export const agencyCarouselItems: CarouselItem[] = [
  { key: '1', src: 'https://stcdn.leadconnectorhq.com/domains/domains.png' },
  { key: '2', src: 'https://stcdn.leadconnectorhq.com/domains/dns-records.png' },
  { key: '3', src: 'https://stcdn.leadconnectorhq.com/domains/connected-products.png' },
  { key: '4', src: 'https://stcdn.leadconnectorhq.com/domains/add-dns-records.png' },
]

export const locationCarouselItems: CarouselItem[] = [
  { key: '5', src: 'https://storage.googleapis.com/highlevel-backend.appspot.com/domain/buy-domain.png' },
  { key: '6', src: 'https://storage.googleapis.com/highlevel-backend.appspot.com/domain/domain-view.png' },
  { key: '7', src: 'https://storage.googleapis.com/highlevel-backend.appspot.com/domain/product-linked.png' },
  { key: '8', src: 'https://storage.googleapis.com/highlevel-backend.appspot.com/domain/dns-management.png' },
]
