import {
  CreateEventPayload,
  EventResponse,
  UpdateEventPayload,
} from '@/types/Events'

import { requests } from '.'

interface LocationAndFunnelParams {
  funnelId: string
  locationId: string
  page: number
  limit: number
}

export const EventService = {
  getAllEvents: (params: LocationAndFunnelParams) => {
    return requests().get<{ events: EventResponse[]; totalCount: number }>(
      `event`,
      {
        params,
      }
    )
  },
  createEvent: (body: CreateEventPayload) => {
    return requests().post<EventResponse>(`event`, body)
  },
  updateEvent: (id: string, body: UpdateEventPayload) => {
    return requests().patch<EventResponse>(`event/${id}`, body)
  },
  deleteEvent: (id: string) => {
    return requests().delete<EventResponse>(`event/${id}`)
  },
}
