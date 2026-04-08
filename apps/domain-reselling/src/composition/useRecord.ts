import { UIInput, UIInputNumber, UISelect } from '@gohighlevel/ghl-ui'
import { computed, h, reactive, ref } from 'vue'

import { useVueI18n } from '@/plugin/vue-i18n'
import { DnsRecordTypeENUM } from '@/types/domain'

export const useRecord = () => {
  const t = useVueI18n()
  const formRef = ref<HTMLFormElement | null>(null)

  const form = reactive<{
    type: DnsRecordTypeENUM
    name: string
    content: string
    ttl: string
    priority?: number
    proxied: boolean
  }>({
    type: DnsRecordTypeENUM.A,
    name: '',
    content: '',
    ttl: '1',
    proxied: false,
  })

  const supported_types: Array<{
    label: string
    value: DnsRecordTypeENUM
  }> = [
    { value: DnsRecordTypeENUM.A, label: 'A' },
    { value: DnsRecordTypeENUM.CNAME, label: 'CNAME' },
    { value: DnsRecordTypeENUM.AAAA, label: 'AAAA' },
    { value: DnsRecordTypeENUM.TXT, label: 'TXT' },
    { value: DnsRecordTypeENUM.MX, label: 'MX' },
  ]

  const ttlOptions = computed(() => [
    { label: t('dnsOperation.ttlOptions.auto'), value: '1' },
    { label: t('dnsOperation.ttlOptions.minutes', { count: 1 }), value: '60' },
    { label: t('dnsOperation.ttlOptions.minutes', { count: 2 }), value: '120' },
    { label: t('dnsOperation.ttlOptions.minutes', { count: 5 }), value: '300' },
    {
      label: t('dnsOperation.ttlOptions.minutes', { count: 10 }),
      value: '600',
    },
    {
      label: t('dnsOperation.ttlOptions.minutes', { count: 30 }),
      value: '1800',
    },
    { label: t('dnsOperation.ttlOptions.hours', { count: 1 }), value: '3600' },
    { label: t('dnsOperation.ttlOptions.hours', { count: 2 }), value: '7200' },
    { label: t('dnsOperation.ttlOptions.hours', { count: 5 }), value: '18000' },
    {
      label: t('dnsOperation.ttlOptions.hours', { count: 12 }),
      value: '43200',
    },
    { label: t('dnsOperation.ttlOptions.days', { count: 1 }), value: '86400' },
  ])

  const renderForm = computed(() => {
    const formStructure = {
      [DnsRecordTypeENUM.A]: [
        {
          label: t('name'),
          key: 'name',
          component: h(UIInput, {
            id: 'record-name',
            placeholder: t('rootDomainHint', { hint: '@' }),
            modelValue: form.name,
            'onUpdate:modelValue': (val: string) => {
              form.name = val
            },
          }),
          className: 'col-span-2',
          rules: {
            name: {
              required: true,
              message: t('recordNameRequiredMessage'),
            },
          },
        },
        {
          label: t('ipv4Address'),
          key: 'content',
          component: h(UIInput, {
            id: 'record-content',
            modelValue: form.content,
            'onUpdate:modelValue': (val: string) => {
              form.content = val
            },
          }),
          className: 'col-span-2',
          rules: {
            content: {
              required: true,
              async asyncValidator(_, value) {
                if (!value?.trim()) {
                  return Promise.reject(
                    new Error(t('ipv4AddressRequiredMessage'))
                  )
                }
                if (!/^(?:\d{1,3}\.){3}\d{1,3}$/.test(value)) {
                  return Promise.reject(
                    new Error(t('ipv4AddressInvalidMessage'))
                  )
                }
                return Promise.resolve()
              },
            },
          },
        },
      ],
      [DnsRecordTypeENUM.CNAME]: [
        {
          label: t('name'),
          key: 'name',
          component: h(UIInput, {
            id: 'record-name',
            placeholder: t('rootDomainHint', { hint: '@' }),
            modelValue: form.name,
            'onUpdate:modelValue': (val: string) => {
              form.name = val
            },
          }),
          className: 'col-span-2',
          rules: {
            name: {
              required: true,
              message: t('recordNameRequiredMessage'),
            },
          },
        },
        {
          label: t('targetAddress'),
          key: 'content',
          component: h(UIInput, {
            id: 'record-content',
            placeholder: t('dnsOperation.placeholders.cnameExample'),
            modelValue: form.content,
            'onUpdate:modelValue': (val: string) => {
              form.content = val
            },
          }),
          className: 'col-span-2',
          rules: {
            content: {
              required: true,
              async asyncValidator(_, value) {
                if (!value?.trim()) {
                  return Promise.reject(new Error(t('targetRequiredMessage')))
                }
                return Promise.resolve()
              },
            },
          },
        },
      ],
      [DnsRecordTypeENUM.AAAA]: [
        {
          label: t('name'),
          key: 'name',
          component: h(UIInput, {
            id: 'record-name',
            placeholder: t('rootDomainHint', { hint: '@' }),
            modelValue: form.name,
            'onUpdate:modelValue': (val: string) => {
              form.name = val
            },
          }),
          className: 'col-span-2',
          rules: {
            name: {
              required: true,
              message: t('recordNameRequiredMessage'),
            },
          },
        },
        {
          label: t('ipv6Address'),
          key: 'content',
          component: h(UIInput, {
            id: 'record-content',
            modelValue: form.content,
            'onUpdate:modelValue': (val: string) => {
              form.content = val
            },
          }),
          className: 'col-span-2',
          rules: {
            content: {
              required: true,
              async asyncValidator(_, value) {
                if (!value?.trim()) {
                  return Promise.reject(
                    new Error(t('ipv6AddressRequiredMessage'))
                  )
                }
                if (!/^(?:[0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}$/.test(value)) {
                  return Promise.reject(
                    new Error(t('ipv6AddressInvalidMessage'))
                  )
                }
                return Promise.resolve()
              },
            },
          },
        },
      ],
      [DnsRecordTypeENUM.TXT]: [
        {
          label: t('name'),
          key: 'name',
          component: h(UIInput, {
            id: 'record-name',
            placeholder: t('rootDomainHint', { hint: '@' }),
            modelValue: form.name,
            'onUpdate:modelValue': (val: string) => {
              form.name = val
            },
          }),
          className: 'col-span-4',
          rules: {
            name: {
              required: true,
              message: t('recordNameRequiredMessage'),
            },
          },
        },
        {
          label: t('content'),
          key: 'content',
          component: h(UIInput, {
            id: 'record-content',
            type: 'textarea',
            autosize: { minRows: 3, maxRows: 6 },
            modelValue: form.content,
            'onUpdate:modelValue': (val: string) => {
              form.content = val
            },
          }),
          className: 'col-span-5',
          rules: {
            content: {
              required: true,
              message: t('contentRequiredMessage'),
            },
          },
        },
      ],
      [DnsRecordTypeENUM.MX]: [
        {
          label: t('name'),
          key: 'name',
          component: h(UIInput, {
            id: 'record-name',
            placeholder: t('rootDomainHint', { hint: '@' }),
            modelValue: form.name,
            'onUpdate:modelValue': (val: string) => {
              form.name = val
            },
          }),
          className: 'col-span-4',
          rules: {
            name: {
              required: true,
              message: t('recordNameRequiredMessage'),
            },
          },
        },
        {
          label: t('mailServer'),
          key: 'content',
          component: h(UIInput, {
            id: 'record-content',
            placeholder: t('dnsOperation.placeholders.mxExample'),
            modelValue: form.content,
            'onUpdate:modelValue': (val: string) => {
              form.content = val
            },
          }),
          className: 'col-span-3',
          rules: {
            content: {
              required: true,
              message: t('mailServerRequiredMessage'),
            },
          },
        },
        {
          label: t('priority'),
          key: 'priority',
          component: h(UIInputNumber, {
            id: 'record-priority',
            type: 'number',
            size: 'large',
            class: 'border-none p-0',
            min: 0,
            max: 65535,
            modelValue: form.priority,
            'onUpdate:modelValue': (val: number) => {
              form.priority = val
            },
          }),
          className: 'col-span-2',
          rules: {
            priority: {
              required: true,
              async asyncValidator(_, value) {
                if (value === undefined) {
                  return Promise.reject(new Error(t('priorityRequiredMessage')))
                }
                if (value < 0) {
                  return Promise.reject(new Error(t('priorityMinMessage')))
                }
                if (value > 65535) {
                  return Promise.reject(new Error(t('priorityMaxMessage')))
                }
                return Promise.resolve()
              },
            },
          },
        },
      ],
    }
    return [
      {
        label: t('type'),
        key: 'type',
        component: h(UISelect, {
          id: 'record-type',
          value: form.type,
          options: supported_types,
          'onUpdate:value': (val: DnsRecordTypeENUM) => {
            form.type = val
            form.name = ''
            form.content = ''
            form.priority = undefined
            form.ttl = '1'
            formRef.value?.getForm()?.restoreValidation?.()
          },
        }),
        className: 'col-span-1',
        rules: {
          type: {
            required: true,
          },
        },
      },
      ...formStructure[form.type],
      {
        label: t('ttl'),
        key: 'ttl',
        component: h(UISelect, {
          id: 'record-ttl',
          value: form.ttl,
          options: ttlOptions.value,
          'onUpdate:value': (val: string) => {
            form.ttl = val
          },
        }),
        className: 'col-span-1',
        rules: {
          ttl: {
            required: true,
          },
        },
      },
    ]
  })

  const formRules = computed(() => {
    return renderForm.value.reduce((acc, item) => {
      acc[item.key] = item.rules[item.key]
      return acc
    }, {})
  })

  return {
    form,
    formRef,
    formRules,
    renderForm,
  }
}
