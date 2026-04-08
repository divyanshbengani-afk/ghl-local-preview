import {
  EntityAdapterInterface,
  GetItemByIdEntityAdapterParams,
  GetItemsEntityAdapterParams,
} from '@/interfaces/EntityAdapterInterface'
import { BlogServices } from '../service/BlogService'

export class BlogEntityAdapter implements EntityAdapterInterface {
  async getItems(params: GetItemsEntityAdapterParams) {
    const blogParams = {
      locationId: params.locationId,
      skip: params.offset,
      limit: params.limit,
      searchTerm: params.name,
    }
    const { data } = await BlogServices.getBlogs(blogParams)
    return {
      count: data?.count || 0,
      items: data?.data || [],
    }
  }

  async getItemById(params: GetItemByIdEntityAdapterParams) {
    const { data } = await BlogServices.getBlogById(params)
    return data?.data
  }
}
