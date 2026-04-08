import config from '@/config'
import { requests } from '.'
const FUNNELS_SERVICE_URL = config?.FUNNELS_SERVICE_URL
const BLOG_SERVICE_URL = config?.BLOG_SERVICE_URL

interface GetFunnelParams {
  locationId: string
  id: string
}

interface GetBlogsParams {
  locationId: string
  skip: number
  limit: number
  searchTerm?: string
}

export type EntityCountParams = {
  locationId: string
  blogId?: string
  fromDate: string
  toDate: string
}

export const BlogServices = {
  getBlogById: (params: GetFunnelParams) =>
    requests(FUNNELS_SERVICE_URL).get(`/funnel/fetch/${params.id}`, {
      params: { locationId: params.locationId },
    }),
  getBlogs: (params: GetBlogsParams) =>
    requests(FUNNELS_SERVICE_URL).get(`/funnel/blog/list`, { params }),
  getBlogTypeRatio: (params: EntityCountParams) =>
    requests(BLOG_SERVICE_URL).get(`/posts/stats/imported-blog-post-ratio`, {
      params,
    }),
  getBlogStats: (locationId: string) =>
    requests(BLOG_SERVICE_URL).get(`/posts/stats/${locationId}`),

  getBlogAuthor: (locationId: string) =>
    requests(BLOG_SERVICE_URL).get(`/authors`, {
      params: { locationId, limit: 0, offset: 0 },
    }),
}
