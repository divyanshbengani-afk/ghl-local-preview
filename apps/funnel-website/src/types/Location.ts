export interface LocationInterface {
  _id: string
  primaryGoogleConnectionId?: string
  gmbTokenExpired?: boolean
  defaultLogicalEliza?: string
  googleAnalyticsAccountId?: string
  pinterest?: string
  facebookAdAccount?: string
  nameLowerCase: string
  address?: string
  isCalendarV3On?: boolean
  googleAnalyticsViewId?: string
  state?: string
  categories?: string[]
  snapshotsLoaded?: string[]
  defaultEmailService?: string
  phone?: string
  addressGeo?: AddressGeo
  dateAdded: string
  facebookPageName?: string
  fbTokenExpired?: boolean
  isvConfiguration: IsvConfiguration
  gmbBusinessScopeExist: boolean
  googleAdwordsMccId?: string
  oldApiKey?: string
  linkedIn?: string
  facebookUrl?: string
  apiKeyUpdateBy?: ApiKeyUpdateBy
  dateUpdated: string
  deleted: boolean
  email?: string
  googleAnalyticsWebPropertyId?: string
  status: string
  reseller: Reseller
  forwardingAddresses?: string
  facebookPageId?: string
  isUserAvailabilityOn?: boolean
  isContactsMigrated?: boolean
  disableContactTimezone?: boolean
  allowBetaAccess?: AllowBetaAccess
  settings: Settings
  validateEmails: boolean
  foursquare?: string
  secReset?: number
  blogRss?: string
  city?: string
  productStatus?: ProductStatus
  yelp?: string
  nicheOption?: NicheOption
  allowDuplicateOpportunity?: boolean
  facebookPageToken?: string
  name: string
  botService?: boolean
  googlePlacesId?: string
  youtube?: string
  launchpad?: Launchpad
  voicemailFile?: any
  instagram?: string
  forwardToAssignedUser?: boolean
  prospectInfo: ProspectInfo
  enableMissedCallText?: boolean
  pauseEliza?: boolean
  allowFacebookNameMerge?: boolean
  hipaaCompliance?: boolean
  allowDuplicateContact?: boolean
  timezone: string
  missedCallText?: string
  twitter?: string
  postalCode?: string
  googlePlus?: string
  companyId: string
  country?: string
  elizaSkipLeadCharge?: boolean
  depreciatedFeatures: DepreciatedFeature[]
  bypassBot?: boolean
  updatedAt: string
  locationDeleteInfo?: LocationDeleteInfo
  appStartDayOfWeek?: string
  language?: string
  startDayOfWeek?: string
  stripe?: any
  use_24hFormat?: boolean
  googleAdsMarkupFee?: number
  saasSetupAlertDismissed?: string
  reverifyEmailOption?: boolean
  gmbIgnoreMessages?: boolean
  locale?: string
  logoUrl?: string
  facebookAdsMarkupFee?: number
  mailgunProviderBucket?: string
  instagramPageId?: string
  recentGoogleConnectionId?: string
  isFbDisconnected?: boolean
  socialPlannerInit?: boolean
  instagramApiError?: boolean
  instagramDmError?: boolean
  suspendedInfo?: SuspendedInfo
  isContactCustomDateMigrated?: boolean
  blacklistConfig?: BlacklistConfig
  permissions?: Permissions
  bccEmails?: string
  isGmbDisconnected?: boolean
  livePaymentMode?: boolean
  stripeAccessRevoked?: boolean
  stripeConnectMode?: string
  elizaCalendarId?: string
  missingWebisteAlertDismissed?: string
  website?: string
  stripeConnectDefaultCurrency?: string
  stripeConnectId?: string
  googleAdwordsId?: string
  validatePhoneNumbers?: boolean
  firstShotEnabled?: boolean
  ignoreElizaTag?: string
}

export interface AddressGeo {
  _latitude: number
  _longitude: number
}

export interface IsvConfiguration {
  emailUnsubscribeEnabled: boolean
  optOutMessageHistory?: OptOutMessageHistory[]
  smsOptOutMessage?: string
  smsOptOutMessageEnabled?: boolean
  smsSendLimit: any
  unsubscribeEmailHistory: UnsubscribeEmailHistory[]
  unsubscribeEmailMessage: string
  emailSendLimit?: number
  senderId?: string
  senderIdPosition?: string
  senderInfoEnabled?: boolean
  senderInfoHistory?: SenderInfoHistory[]
  senderInfoMessage?: string
}

export interface OptOutMessageHistory {
  newMessage?: string
  prevMessage?: string
  timestamp: number
  type: string
  userId: string
  newStatus?: boolean
}

export interface UnsubscribeEmailHistory {
  newMessage: string
  timestamp: number
  type: string
  userId: string
  prevMessage?: string
}

export interface SenderInfoHistory {
  senderInfoEnabled: boolean
  timestamp: number
  type: string
  userId: string
}

export interface ApiKeyUpdateBy {
  oldAPIKey: string
  updatedAt: string
  userId: string
}

export interface Reseller {
  wordpress: Wordpress
  yext: Yext
}

export interface Wordpress {
  backupFiles?: BackupFile[]
  dns?: Dns
  domain?: string
  hlPrice?: number
  installationType?: string
  locationEnabled: boolean
  locationPrice?: number
  meta: Meta
  paymentStatus: string
  priceId?: string
  restore?: Restore
  restoreThirdParty?: RestoreThirdParty
  status?: string
  subscriptionId?: string
  wpEndpoint?: string
  wpId: any
  infra?: string
  domains?: Domain[]
  subDomains?: SubDomains
  wpEmail?: string
  wpLanguage?: string
  wpPassword?: string
  wpUserName?: string
}

export interface BackupFile {
  fileName: string
  success: boolean
  url: string
}

export interface Dns {
  aRecord: string
  cname: string
}

export interface Meta {
  instanceMigrated?: boolean
  plan?: string
  purchaseDate?: string
  purchaseType?: string
  installStarted?: string
  saasPlan?: string
  ip?: string
  locationSellAmount?: number
  sellCurrency?: string
  userId?: string
}

export interface Restore {
  inProgress: boolean
  lastRestore: string
  lastRestoreStarted: string
}

export interface RestoreThirdParty {
  requestTime: string
  restoreComplete: string
  restoreStatus: string
  message?: string
}

export interface Domain {
  createdAt: string
  defaultDomain?: boolean
  domain: string
  pointed: boolean
  primary: boolean
  sslStatus: string
  verified: boolean
  mainDomain?: boolean
  dnsCheckedAt?: string
  records?: Record[]
}

export interface Record {
  name: string
  status: string
  type: string
  value: string
}

export interface SubDomains {
  backupFiles: any[]
  dns: Dns2
  domain: string
  hlPrice: number
  installationType: string
  locationEnabled: boolean
  meta: Meta2
  paymentStatus: string
  priceId: string
  restoreThirdParty: RestoreThirdParty2
  status: string
  subDomains: string[]
  subscriptionId: string
  wpEmail: string
  wpEndpoint: string
  wpId: string
  wpLanguage: string
  wpPassword: string
  wpUserName: string
}

export interface Dns2 {
  aRecord: string
  cname: string
}

export interface Meta2 {
  ip: string
  locationSellAmount: number
  purchaseDate: string
  userId: string
}

export interface RestoreThirdParty2 {
  requestTime: string
  restoreComplete: string
  restoreStatus: string
}

export interface Yext {
  hlPrice?: number
  locationEnabled: boolean
  locationId?: string
  locationPrice?: number
  paymentStatus?: string
  priceId?: string
  status?: string
  statusMessage?: string
  subscriptionId?: string
  meta?: Meta3
}

export interface Meta3 {
  purchaseDate: string
  purchaseType: string
  saasPlan?: string
}

export interface AllowBetaAccess {
  payments?: boolean
  workflow?: boolean
}

export interface Settings {
  attribution: any
  chatwidget?: any
  clio: any
  drchrono: any
  email: Email
  emailIsvSettings: EmailIsvSettings
  previousStripeCustomerId?: string
  qbo: any
  review?: Review
  sms: Sms
  social: Social
  syncLegacyCompanyName?: boolean
  textwidget?: Textwidget
  whatsapp?: any
  widget: Widget
  allowedAddSmtp?: boolean
  blockAddSmtp?: boolean
  saasSettings?: SaasSettings
}

export interface Email {
  enabled?: boolean
  afterCheckInHours?: string
  heading?: string
  message?: string
  positive?: string
  reviewLink?: string
  subject?: string
}

export interface EmailIsvSettings {
  domain: string
  emailCharges: number
  hasLcEmail: boolean
}

export interface Review {
  lastSync?: string
}

export interface Sms {
  enabled?: boolean
  afterCheckInHours?: string
  image?: string
  imageEnabled?: boolean
  message?: string
  reviewLink?: string
}

export interface Social {
  directoriesEnabled?: boolean
  directoriesPostLimit?: number
  directoriesStars?: number
  facebookEnabled?: boolean
  facebookPostLimit?: number
  facebookStars?: number
  googleplusEnabled?: boolean
  googleplusPostLimit?: number
  googleplusStars?: number
  searchengineEnabled?: boolean
  searchenginePostLimit?: number
  searchengineStars?: number
  twitterEnabled?: boolean
  twitterPostLimit?: number
  twitterStars?: number
}

export interface Textwidget {
  agencyName?: string
  agencyWebsite?: string
  autoCountryCode?: boolean
  countryCode?: string
  enableRevisitMessage?: boolean
  heading?: string
  legalMsg?: string
  promptAvatar?: string
  promptMsg?: string
  revisitPromptMsg?: string
  showAgencyBranding?: boolean
  showPrompt?: boolean
  subHeading?: string
  successMsg?: string
  supportContact?: string
  thankYouMsg?: string
  useEmailField?: boolean
  widgetPrimaryColor?: string
}

export interface Widget {
  bgcolor?: string
  headertext?: string
  poweredbyDisabled?: boolean
  ratingcolor?: string
  titlecolor?: string
}

export interface SaasSettings {
  isLocked?: boolean
  saasMode: string
  saasPlanId?: string
  saasProducts?: string[]
  stripeCustomerId?: string
  stripePlanDetails?: StripePlanDetails
  twilioRebilling: TwilioRebilling
  complementaryCredits?: ComplementaryCredits
  mailgunRebilling?: MailgunRebilling
  whatsappRebilling?: WhatsappRebilling
  locationCancelEnabled?: boolean
  locationUpgradeEnabled?: boolean
}

export interface StripePlanDetails {
  priceId: string
  productId: string
  subscriptionId: string
  subscriptionStatus?: string
}

export interface TwilioRebilling {
  enabled: boolean
  markup: number
}

export interface ComplementaryCredits {
  amount: any
  type: string
}

export interface MailgunRebilling {
  enabled: boolean
  markup: number
  price: number
}

export interface WhatsappRebilling {
  enabled: boolean
  markup: number
}

export interface ProductStatus {
  conversations: boolean
  listings: boolean
  reviews: boolean
  social: boolean
}

export interface NicheOption {
  niche: string
  remindDate?: string
  userId: string
  others?: boolean
}

export interface Launchpad {
  isChatWidgetDisconnected: boolean
  isChatWidgetIntegrated: boolean
  isMobileAppInstalled: boolean
  isStripeConnected: boolean
  website: string
  isStripeDisconnected?: boolean
}

export interface ProspectInfo {
  email: string
  firstName?: string
  lastName?: string
  lastname?: string
}

export interface DepreciatedFeature {
  enable: boolean
  name: string
  routes: string[]
}

export interface LocationDeleteInfo {
  closeTwilioSubAccounts: boolean
  deleteCancelledInfo: DeleteCancelledInfo
  deleteScheduledInfo: DeleteScheduledInfo
  deletionCloudTaskId: string
  locationDeleteStatus: string
  scheduledDeletionTime: string
}

export interface DeleteCancelledInfo {
  email: string
  id: string
  requestedIp: string
  requestedOn: string
  role: string
  type: string
  username: string
}

export interface DeleteScheduledInfo {
  email: string
  id: string
  requestedIp: string
  requestedOn: string
  role: string
  type: string
  username: string
}

export interface SuspendedInfo {
  paused: boolean
  reason: string
}

export interface BlacklistConfig {
  lockedFeatures: string[]
  version: number
}

export interface Permissions {
  adwordsReportingEnabled: boolean
  affiliateManagerEnabled?: boolean
  agentReportingEnabled: boolean
  appointmentsEnabled: boolean
  attributionsReportingEnabled: boolean
  bloggingEnabled?: boolean
  botServiceEnabled: boolean
  bulkRequestsEnabled: boolean
  campaignsEnabled: boolean
  contactsEnabled: boolean
  conversationsEnabled: boolean
  dashboardStatsEnabled: boolean
  emailBuilderEnabled: boolean
  facebookAdsReportingEnabled: boolean
  facebookMessengerEnabled: boolean
  formsEnabled: boolean
  funnelsEnabled: boolean
  gmbCallTrackingEnabled: boolean
  gmbMessagingEnabled: boolean
  htmlBuilderEnabled: boolean
  invoiceEnabled?: boolean
  marketingEnabled: boolean
  membershipEnabled: boolean
  opportunitiesEnabled: boolean
  phoneCallEnabled: boolean
  reviewsEnabled: boolean
  settingsEnabled: boolean
  smsEmailTemplatesEnabled: boolean
  socialPlanner?: boolean
  surveysEnabled: boolean
  tagsEnabled: boolean
  textToPayEnabled: boolean
  triggerLinksEnabled: boolean
  triggersEnabled: boolean
  webChatEnabled: boolean
  websitesEnabled: boolean
  workflowsEnabled: boolean
}
