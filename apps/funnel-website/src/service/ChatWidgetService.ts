import { ChatWidget, GetChatWidgetPayload } from '@/types/ChatWidget'
import { requests } from '.'
import config from '@/config'

export const ChatWidgetService = {
  fetchAllChatWidgets: (params: GetChatWidgetPayload) => {
    return requests(config.CHAT_WIDGET_SERVICE_URL).get<{
      chatWidgets: ChatWidget[]
      totalCount: number
    }>(
      `list?limit=${params.limit}&offset=${params.offset}&locationId=${params.locationId}`
    )
  },
}
