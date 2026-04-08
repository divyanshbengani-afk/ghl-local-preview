import {
  DOMAIN_CONNECT_PRODUCT_TYPES,
  DOMAIN_CONNECT_PROVIDERS,
} from '../types'

import { requests } from '.'

export interface InitDomainConnectParams {
  domain: string
}

export interface InitDomainParams extends InitDomainConnectParams {
  IP: string
}

export interface InitRootDomainAndCnameParams extends InitDomainConnectParams {
  IP: string
  cnameValue: string
}

export interface InitCnameParams extends InitDomainConnectParams {
  cnameValue: string
  host: string
}

export interface InitTxtSslParams extends InitDomainConnectParams {
  txtAcmeValue: string
  txtCfValue: string
}

export interface InitRootDomainAndTxtSslParams extends InitDomainConnectParams {
  txtAcmeValue: string
  txtCfValue: string
  IP: string
}

export interface InitTxtDynamicParams extends InitDomainConnectParams {
  txtValue: string
  host: string
}

export interface InitEmailParams extends InitDomainConnectParams {
  txtHost1: string
  txtValue1: string
  txtValue2: string
  cnameValue: string
  mxHost1: string
  mxValue1: string
  mxHost2: string
  mxValue2: string
  mxHost3?: string
  mxValue3?: string
  host?: string
  dmarcValue?: string
}

export interface InitVerifyDomainConnectParams extends InitDomainConnectParams {
  locationId?: string
  productArea: DOMAIN_CONNECT_PRODUCT_TYPES
  template: string
}

export interface DomainConnectResponse {
  href: string
  searchParams: string
}

export interface DomainPreCheckParams {
  domain: string
  host?: string
  productArea: DOMAIN_CONNECT_PRODUCT_TYPES
  locationId?: string
}

export interface DomainPreCheckResponse {
  conflict: boolean
  message: string
  helpDocLink: string
  connectedToOtherLocation?: boolean
  conflictType: string
  conflictingProduct?: string
  fullDomain?: string
}

export const DomainConnectServices = {
  initDomainConnectRootDomain: (params: InitDomainParams) =>
    requests().get<{
      ok: DomainConnectResponse
    }>(`/a-record`, { params }),
  initDomainConnectRootDomainAndCNameRecord: (
    params: InitRootDomainAndCnameParams
  ) =>
    requests().get<{
      ok: DomainConnectResponse
    }>(`/a-cname-record`, { params }),
  initDomainConnectRootDomainAndTxtSslRecord: (
    params: InitRootDomainAndTxtSslParams
  ) =>
    requests().get<{
      ok: DomainConnectResponse
    }>(`/a-txt-ssl-record`, { params }),
  initDomainConnectCname: (params: InitCnameParams) =>
    requests().get<{
      ok: DomainConnectResponse
    }>(`/cname`, { params }),
  initDomainConnectTxtSsl: (params: InitTxtSslParams) =>
    requests().get<{
      ok: DomainConnectResponse
    }>(`/txt-ssl`, { params }),
  initDomainConnectTxtDynamic: (params: InitTxtDynamicParams) =>
    requests().get<{
      ok: DomainConnectResponse
    }>(`/txt-dynamic`, { params }),
  initDomainConnectEmail: (params: InitEmailParams) =>
    requests().get<{
      ok: DomainConnectResponse
    }>(`/email`, { params }),
  verifyDNSProviderTemplateData: (data: InitVerifyDomainConnectParams) =>
    requests().post<{ provider: DOMAIN_CONNECT_PROVIDERS; domainId?: string }>(
      `/verify-domain-connect-template`,
      data
    ),
  migrateDNSRecords: (data: InitVerifyDomainConnectParams) =>
    requests().post<{ success: boolean }>(`/migrate-records`, data),
  domainPreCheck: (payload: DomainPreCheckParams) =>
    requests().post<DomainPreCheckResponse>(`/check-domain-conflict`, payload),
}
