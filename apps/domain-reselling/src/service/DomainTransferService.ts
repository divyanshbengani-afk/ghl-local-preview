import { CheckTransferConditionsResponse } from '@/types/domain'
import { requests } from '.'
import { LocationIdInterface } from './DomainService'

export interface CheckDomainTransferConditionsInterface
  extends LocationIdInterface {
  domain: string
  authCode?: string
  checkZone: boolean
}

export interface CreateTransferEntryInterface extends LocationIdInterface {
  name: string
  registrar?: string
}

export interface TransferDomainInterface extends LocationIdInterface {
  domainId: string
  authCode: string
  years: number
}

export interface GetDomainInfoInterface extends LocationIdInterface {
  domainName: string
}

export interface PendingTransferDomainsInterface extends LocationIdInterface {
  domains: string
}

export interface DomainInfoResponse {
  domainName: string
  registrar: string
  expiry: string
  newExpiry: string
  transferFee: number
  registerDate: string
  registrarLink?: string
  nameServers?: string[]
}

export enum DOMAIN_TRANSFER_STATUS {
  TRANSFER_REJECTED = 'transferRejected',
  TRANSFER_PENDING = 'transferPending',
  REGISTRATION_ACTIVE = 'registrationActive',
  TRANSFER_FAILED = 'failed',
}

export interface TransferStatusResponse {
  success: boolean
  state: DOMAIN_TRANSFER_STATUS
}

export interface TransferEntryDetailsResponse {
  id: string
  domain: string
  locationId: string
  companyId: string
  status: DOMAIN_TRANSFER_STATUS
  transferInitiatedAt?: Date
  transferRejectedEarlier?: boolean
}

export interface PendingTransferDomainsResponse {
  success: boolean
  data: {
    domain: string
    status: string
    locationOwner: boolean
    transferId?: string
  }[]
}

export interface DnsRecordChanges {
  deletes?: any[]
  patches?: any[]
  puts?: any[]
  posts?: any[]
}

export const TransferService = {
  checkDomainTransferConditions: (
    body: CheckDomainTransferConditionsInterface
  ) =>
    requests().post<CheckTransferConditionsResponse>(
      '/transfer/check-domain-transfer-conditions',
      body
    ),

  createTransferEntry: (body: CreateTransferEntryInterface) =>
    requests().post<{ success: boolean; message: string; id: string }>(
      '/transfer/create-transfer-entry',
      body
    ),

  initiateTransferDomain: (body: TransferDomainInterface) =>
    requests().post<{ success: boolean; message: string; data: any }>(
      '/transfer/domain',
      body
    ),

  getDomainInfo: (params: GetDomainInfoInterface) =>
    requests().get<DomainInfoResponse>('/transfer/domain-info', { params }),

  importRecordsFromBindFile: (transferId: string, formData: FormData) => {
    return requests().post<{ success: boolean; message: string }>(
      `/transfer/import-records-from-bind-file/${transferId}`,
      formData
    )
  },

  getTransferEntryDetails: (transferId: string) =>
    requests().get<TransferEntryDetailsResponse>(
      `/transfer/get-transfer-entry/${transferId}`
    ),

  getAllPendingTransferDomains: (params: PendingTransferDomainsInterface) =>
    requests().get<PendingTransferDomainsResponse>(
      '/transfer/pending-transfer-domains',
      { params }
    ),

  refreshTransferStatus: (transferId: string) =>
    requests().get<TransferStatusResponse>(
      `/transfer/refresh-transfer-status/${transferId}`
    ),

  scanDomainForAllRecords: (transferId: string) =>
    requests().get<{ success: boolean; message: string }>(
      `/transfer/scan-for-all-records/${transferId}`
    ),

  resetTransferProcess: (transferId: string) =>
    requests().delete<{ success: boolean; message: string }>(
      `/transfer/reset-transfer-process/${transferId}`
    ),
}
