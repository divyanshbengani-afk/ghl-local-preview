import { mount } from '@vue/test-utils'
import App from '../App.vue'

vi.mock('../plugin/vue-i18n', () => ({
  useVueI18n: () => (key: string) => key,
}))

describe('App.vue', () => {
  it('mounts without errors', () => {
    const wrapper = mount(App)
    expect(wrapper.exists()).toBe(true)
  })

  it('renders the translation key', () => {
    const wrapper = mount(App)
    expect(wrapper.text()).toBe('app.testBuild')
  })

  it('has the correct css class', () => {
    const wrapper = mount(App)
    expect(wrapper.find('.text-primary-500').exists()).toBe(true)
  })
})
