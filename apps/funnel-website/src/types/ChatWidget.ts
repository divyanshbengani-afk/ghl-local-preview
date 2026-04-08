export interface ChatWidget {
  name: string
  chatType: string
  _id: string
  updatedAt: string
}

export interface GetChatWidgetPayload {
  locationId: string
  limit: number
  offset: number
}
