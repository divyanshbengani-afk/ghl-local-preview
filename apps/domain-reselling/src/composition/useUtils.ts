import {
  ConnectedProduct,
  DOMAIN_HUB_CONNECTED_PRODUCT_TYPE,
  DomainHub,
} from '@/types/domain-hub'

import { useVueI18n } from '@/plugin/vue-i18n'
import { FunnelLookupServices } from '@/service/FunnelLookupService'
import dayjs from 'dayjs'
import { getSubdomain } from 'tldts'

export const useUtils = () => {
  const t = useVueI18n()
  const getDomainStatus = (expiryAt: Date) => {
    const expiryDate = dayjs(expiryAt)
    const currentDate = dayjs()
    if (expiryDate.isBefore(currentDate)) {
      return {
        active: false,
        label: t('expired'),
      }
    }
    return {
      active: true,
      label: t('active'),
    }
  }

  const getRootOrSubdomain = (domain: string) => {
    const subDomain = getSubdomain(domain)
    return subDomain || domain
  }

  const activateRefreshTimer = (createdAt: Date) => {
    const createdAtDate = dayjs(createdAt)
    const currentDate = dayjs()
    const diff = currentDate.diff(createdAtDate, 'seconds')
    if (diff < 80) {
      return {
        difference: (80 - diff) * 1000,
        refresh: true,
      }
    }
    return {
      difference: 0,
      refresh: false,
    }
  }

  const domainActionRequired = (
    rowData: ConnectedProduct,
    funnelDomainDetails?: any
  ) => {
    const { product, meta, connectedProductDetails, isRedirect } = rowData
    switch (product) {
      case DOMAIN_HUB_CONNECTED_PRODUCT_TYPE.SITES: {
        const keys = Object.keys(connectedProductDetails)
        return (
          keys.length === 0 ||
          (!isRedirect &&
            funnelDomainDetails?.defaultDomain &&
            (!funnelDomainDetails?.defaultPage ||
              !funnelDomainDetails?.errorPage))
        )
      }
      case DOMAIN_HUB_CONNECTED_PRODUCT_TYPE.EMAIL_ISV:
        return meta?.ssl !== 'ISSUED'
      case DOMAIN_HUB_CONNECTED_PRODUCT_TYPE.WORDPRESS:
        return meta?.verified === false
      default:
        return false
    }
  }

  /**
   * Sets up domain hub details by processing connected products and handling redirects
   * @param domain - The domain hub object
   * @param locationId - The location ID for the current context
   */
  const setupDomainHubDetails = async (
    domain: DomainHub,
    locationId: string
  ) => {
    if (!domain?.connectedProducts?.length) return domain

    // Create a new object to maintain immutability
    const updatedDomain = { ...domain }

    // Sort connected products by update date (newest first)
    updatedDomain.connectedProducts.sort(
      (a, b) =>
        new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
    )

    // Define special product types once
    const specialProductTypes = [
      DOMAIN_HUB_CONNECTED_PRODUCT_TYPE.EMAIL_ISV,
      DOMAIN_HUB_CONNECTED_PRODUCT_TYPE.SITES,
    ] as const

    // Create a Map for faster domain lookup
    const domainMap = new Map()

    // Filter and deduplicate products
    updatedDomain.connectedProducts = updatedDomain.connectedProducts.reduce(
      (acc, product) => {
        const existingProducts = domainMap.get(product.domain) || []

        const shouldInclude =
          !existingProducts.length || // First occurrence
          (specialProductTypes.includes(
            product.product as (typeof specialProductTypes)[number]
          ) && // Special product
            existingProducts.some(existing =>
              specialProductTypes.includes(
                existing as (typeof specialProductTypes)[number]
              )
            ))

        if (shouldInclude) {
          domainMap.set(product.domain, [...existingProducts, product.product])
          acc.push(product)
        }

        return acc
      },
      []
    )

    // Handle SITES redirects
    const sitesProducts = updatedDomain.connectedProducts.filter(
      product => product.product === DOMAIN_HUB_CONNECTED_PRODUCT_TYPE.SITES
    )

    if (sitesProducts.length) {
      try {
        const { data: redirects } =
          await FunnelLookupServices.getBulkRegexRedirects({
            domains: sitesProducts.map(p => p.domain),
            locationId,
          })

        // Create a Map for faster redirect lookup
        const redirectMap = new Map(
          redirects.map(redirect => [redirect.domain, redirect])
        )

        // Update products with redirect information
        updatedDomain.connectedProducts = updatedDomain.connectedProducts.map(
          product => {
            if (product.product !== DOMAIN_HUB_CONNECTED_PRODUCT_TYPE.SITES) {
              return { ...product, isRedirect: false }
            }

            const redirect = redirectMap.get(product.domain)
            if (!redirect) {
              return { ...product, isRedirect: false }
            }

            const targetDomain = updatedDomain.connectedProducts.find(
              item =>
                item.domain === redirect.target &&
                item.product === DOMAIN_HUB_CONNECTED_PRODUCT_TYPE.SITES
            )

            return {
              ...product,
              meta: {
                connectedProductDomainId:
                  targetDomain?.meta?.connectedProductDomainId,
                originalConnectedProductDomainId:
                  product?.meta?.connectedProductDomainId,
                targetDomain: redirect.target,
              },
              isRedirect: true,
            }
          }
        )
      } catch (error) {
        console.error('Error fetching redirects:', error)
      }
    }

    return updatedDomain
  }

  return {
    getDomainStatus,
    getRootOrSubdomain,
    activateRefreshTimer,
    domainActionRequired,
    setupDomainHubDetails,
  }
}
