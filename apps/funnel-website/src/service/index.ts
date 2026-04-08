import axios, { AxiosRequestConfig } from 'axios'

import config from '@/config'
import deployment_config from '../../deployment-config.json'

declare global {
  interface Window {
    getToken: any
  }
}

const getHeader = () => {
  return {
    channel: 'APP',
    source: 'WEB_USER',
    version: '2021-07-28',
  }
}

export const requests = (host?: string) => {
  const baseUrl = host || config.FUNNEL_SERVICE_URL

  const axiosInstance = axios.create({
    baseURL: baseUrl,
    headers: getHeader(),
  })

  axiosInstance.interceptors.request.use(
    async (requestConfig: AxiosRequestConfig) => {
      try {
        requestConfig.headers['token-id'] = await window.getToken()
        requestConfig.headers['developer_version'] = deployment_config?.version
      } catch (e) {
        console.error(e)
      }
      return requestConfig
    }
  )

  return axiosInstance
}
