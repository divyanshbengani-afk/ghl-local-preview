import { DEFAULT_DATE_RANGE_DAYS } from '@/helper/const'
import {
  EntityAdapterInterface,
  GetItemByIdEntityAdapterParams,
  GetItemsEntityAdapterParams,
} from '@/interfaces/EntityAdapterInterface'
import { ExternalAnalyticsService } from '@/service/ExternalAnalyticsService'
import moment from 'moment'

/**
 * External Analytics Entity Adapter
 * Implements EntityAdapterInterface for external tracking filter options
 */
export class ExternalAnalyticsEntityAdapter implements EntityAdapterInterface {
  /**
   * Get list of filter options (forms/pages)
   * @param params - Entity list parameters
   * @returns Promise with items count and list
   */
  async getItems(params: GetItemsEntityAdapterParams): Promise<{
    count: number
    items: any[]
  }> {
    try {
      // Get date range for filter options
      const toDate = moment().format('YYYY-MM-DD')
      const fromDate = moment()
        .subtract(DEFAULT_DATE_RANGE_DAYS, 'days')
        .format('YYYY-MM-DD')

      const response = await ExternalAnalyticsService.getFilterOptions({
        locationId: params.locationId,
        fromDate,
        toDate,
      })

      // Combine forms and pages as entity items
      const forms = response?.data?.forms || []
      const pages = response?.data?.pages || []

      // Transform to entity format
      const items = [
        ...forms.map((form: any) => ({
          _id: form.value,
          name: form.label,
          type: 'form',
        })),
        ...pages.map((page: any) => ({
          _id: page.value,
          name: page.label,
          type: 'page',
        })),
      ]

      // Filter by name if search query provided
      const filteredItems = params.name
        ? items.filter((item: any) =>
            item.name.toLowerCase().includes(params.name.toLowerCase())
          )
        : items

      // Apply pagination
      const paginatedItems = filteredItems.slice(
        params.offset,
        params.offset + params.limit
      )

      return {
        count: filteredItems.length,
        items: paginatedItems,
      }
    } catch (error) {
      console.error('Failed to get external analytics items:', error)
      return { count: 0, items: [] }
    }
  }

  /**
   * Get item by ID
   * @param params - Get item by ID parameters
   * @returns Promise with item data
   */
  async getItemById(params: GetItemByIdEntityAdapterParams): Promise<any> {
    try {
      // For external analytics, we don't have a dedicated endpoint for single item
      // Return the ID as the item
      return {
        _id: params.id,
        name: params.id,
      }
    } catch (error) {
      console.error('Failed to get external analytics item by ID:', error)
      return { _id: params.id, name: params.id }
    }
  }
}
