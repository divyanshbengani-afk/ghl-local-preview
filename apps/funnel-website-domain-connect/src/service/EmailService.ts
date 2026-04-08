import config from '@/config'
import { requests } from '.'

export interface EmailISVRecordParams {
  domain: string
  locationId?: string
  companyId?: string
}

export interface EmailISVRecords {
  receivingDnsRecords: DnsRecord[]
  sendingDnsRecords: DnsRecord[]
  dmarcRecord: DnsRecord
  message: string
}

export enum EmailRecordENUM {
  CNAME = 'CNAME',
  TXT = 'TXT',
  MX = 'MX',
}

export interface DnsRecord {
  isActive: boolean
  cached: any[]
  priority: string
  recordType: EmailRecordENUM
  name?: string
  valid: string
  value: string
  host: string
}

export const EmailService = {
  getEmailISVDomainRecords: (params: EmailISVRecordParams) =>
    requests(config.EMAIL_ISV_SERVICE_URL).get<EmailISVRecords>(
      `/feature/domain/${params.domain}`,
      {
        params: {
          locationId: params.locationId,
          companyId: params.companyId,
        },
      }
    ),
}
