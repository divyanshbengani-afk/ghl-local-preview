import config from '@/config'
import { requests } from '.'

interface WordpressRecordParams {
  domain: string
  locationId: string
}

interface WordpressRecords {
  cnameValue: string
}

export const WordpressService = {
  getWordpressCNAMEAddress: (params: WordpressRecordParams) =>
    requests(config.WORDPRESS_SERVICE_URL).get<WordpressRecords>(
      `domain/${params.locationId}/domain-connect/dns-records/${params.domain}`
    ),
}
