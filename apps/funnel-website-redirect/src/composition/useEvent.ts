import { useNotification } from '@gohighlevel/ghl-ui'

export const useEvent = () => {
  const notification = useNotification()

  const sendNotification = (params: {
    title: string
    description?: string
    type?: 'default' | 'error' | 'info' | 'success' | 'warning'
  }) => {
    notification.create({
      ...params,
      duration: 5000,
    })
  }

  const delay = (wait: number) =>
    new Promise(resolve => setTimeout(resolve, wait))

  return {
    sendNotification,
    delay,
  }
}
