<script setup lang="ts">
import { useVueI18n } from '@/plugin/vue-i18n'
import {
  LinkExternal01Icon,
  Lock01Icon,
  LockUnlocked01Icon,
  RefreshCw01Icon,
} from '@gohighlevel/ghl-icons/24/outline'
import {
  UIButton,
  UIForm,
  UIFormItem,
  UIInput,
  UITable,
  UITextMdMedium,
  UITextSmMedium,
  UITextSmNormal,
} from '@gohighlevel/ghl-ui'
import { computed, h, ref } from 'vue'

const props = defineProps<{
  domain: string
  registrar?: string
  transferFee?: number
  isLoading?: boolean
  isLocked: boolean
  registrarLink?: string
  isRefreshingLockedStatus?: boolean
}>()

const t = useVueI18n()
const emit = defineEmits<{
  (e: 'prev-step')
  (e: 'finalize', authCode: string)
  (e: 'refresh-locked-status')
}>()

const formRef = ref<any>(null)
const formModel = ref({
  authCode: '',
})

const formRules = {
  authCode: {
    required: true,
    trigger: 'blur',
    asyncValidator: async (_rules: any, value: string) => {
      if (!value || value.trim() === '') {
        return new Promise((_resolve, reject) => {
          reject(new Error(t('domainTransfer.authCodeRequired')))
        })
      }
      return Promise.resolve()
    },
  },
}

const finalizeTransfer = async () => {
  try {
    await formRef.value?.getForm()?.validate()
    emit('finalize', formModel.value.authCode)
  } catch (err) {
    console.error('Error while validating form', err)
  }
}

const normalizeRegistrar = (value?: string) => {
  const trimmedValue = value?.trim()
  if (!trimmedValue || trimmedValue.toUpperCase() === 'N/A') {
    return t('notAvailable')
  }

  return trimmedValue
}

const hasValidRegistrar = (value?: string) => {
  const trimmedValue = value?.trim()
  return !!trimmedValue && trimmedValue.toUpperCase() !== 'N/A'
}

const tableColumns = computed(() => [
  {
    title: t('domain'),
    key: 'domain',
    render: (row: any) =>
      h(
        UITextMdMedium,
        { class: 'text-gray-900' },
        {
          default: () => row.domain,
        }
      ),
  },
  {
    title: t('domainTransfer.currentRegistrar'),
    key: 'registrar',
    render: (row: any) => {
      const registrarLabel = normalizeRegistrar(row.registrar)

      if (props.registrarLink && hasValidRegistrar(row.registrar)) {
        return h(
          'a',
          {
            class: 'flex items-center',
            href: props.registrarLink,
            target: '_blank',
            rel: 'noopener noreferrer',
          },
          [
            h(
              UITextMdMedium,
              { class: 'text-blue-600' },
              {
                default: () => [
                  h(
                    'u',
                    {},
                    {
                      default: () => registrarLabel,
                    }
                  ),
                  h(LinkExternal01Icon, {
                    class:
                      'h-4 w-4 text-blue-600 flex-shrink-0 inline-flex ml-1',
                  }),
                ],
              }
            ),
          ]
        )
      }

      return h(
        UITextMdMedium,
        { class: 'text-gray-900' },
        {
          default: () => registrarLabel,
        }
      )
    },
  },
  {
    title: () =>
      h(
        'div',
        {
          class: 'flex items-center gap-1',
        },
        [
          h(
            'span',
            {},
            {
              default: () => t('domainTransfer.lockStatus'),
            }
          ),
          h(RefreshCw01Icon, {
            class:
              'h-4 w-4 text-blue-600 flex-shrink-0 cursor-pointer active:animate-spin',
            onClick: () => emit('refresh-locked-status'),
          }),
        ]
      ),
    key: 'status',
    render: () =>
      h(
        'span',
        {
          class: [
            'inline-flex items-center px-2.5 py-0.5 rounded-full',
            props.isLocked
              ? 'bg-gray-100 text-grey-800'
              : 'bg-green-50 text-green-800',
          ],
        },
        [
          h(props.isLocked ? Lock01Icon : LockUnlocked01Icon, {
            class: [
              'h-3.5 w-3.5 mr-1',
              props.isLocked ? 'text-grey-600' : 'text-green-600',
            ],
          }),
          h(
            UITextSmNormal,
            { class: 'font-medium' },
            {
              default: () => (props.isLocked ? t('locked') : t('unlocked')),
            }
          ),
        ]
      ),
  },
  {
    title: t('domainTransfer.authCode'),
    key: 'authCode',
    width: '25%',
    render: () =>
      h('div', { class: 'relative' }, [
        h(
          UIFormItem,
          {
            path: 'authCode',
            showLabel: false,
            showFeedback: false,
          },
          {
            default: () =>
              h(UIInput, {
                id: 'auth-code-input',
                modelValue: formModel.value.authCode,
                'onUpdate:modelValue': (value: string) => {
                  formModel.value.authCode = value
                },
                placeholder: t('domainTransfer.authCodePlaceholder'),
                required: true,
              }),
          }
        ),
      ]),
  },
  {
    title: t('domainTransfer.transferFee'),
    key: 'fee',
    render: (row: any) =>
      h(
        UITextMdMedium,
        { class: 'text-gray-900' },
        {
          default: () => `$${row.fee}`,
        }
      ),
  },
])

const tableData = computed(() => [
  {
    domain: props.domain,
    registrar: props.registrar || '-',
    status: props.isLocked ? t('locked') : t('unlocked'),
    authCode: formModel.value.authCode,
    fee: props.transferFee,
  },
])
</script>

<template>
  <div>
    <div class="mt-4">
      <UIForm
        id="domain-transfer-form"
        ref="formRef"
        :model="formModel"
        :rules="formRules"
      >
        <UITable
          id="domain-transfer-details-table"
          :loading="isLoading || isRefreshingLockedStatus"
          :columns="tableColumns"
          :data="tableData"
          :hide-footer="true"
          :enable-text-search="false"
        />
      </UIForm>
    </div>

    <!-- Agreement Text -->
    <UITextSmNormal class="mt-4 text-gray-600">
      {{ t('domainTransfer.confirmationCard.description') }}
      <a
        href="https://www.leadconnectorhq.com/terms2"
        id="transfer-in-finalize-transfer-terms-and-conditions-link"
        data-testid="transfer-in-finalize-transfer-terms-and-conditions-link"
        target="_blank"
        class="inline-block text-blue-600 no-underline hover:no-underline"
      >
        <UITextSmMedium class="text-blue-600 underline">
          {{ t('termsAndConditionLink') }}
        </UITextSmMedium>
      </a>
      {{ t('domainTransfer.dnsRecords.forDomainTransfer') }}
    </UITextSmNormal>

    <!-- Action Buttons -->
    <div class="flex justify-end items-center gap-3 mt-6">
      <UIButton
        id="domain-transfer-back-button"
        type="default"
        @click="emit('prev-step')"
        :disabled="isLoading || isRefreshingLockedStatus"
      >
        <UITextSmMedium class="font-semibold">{{
          t('domainTransfer.back')
        }}</UITextSmMedium>
      </UIButton>

      <UIButton
        id="domain-transfer-finalize-button"
        type="primary"
        @click="finalizeTransfer"
        :loading="isLoading"
        :disabled="isLoading || isRefreshingLockedStatus"
        class="px-4 py-2 bg-blue-600 hover:bg-blue-700"
      >
        <UITextSmMedium class="font-semibold">{{
          t('domainTransfer.steps.finalize')
        }}</UITextSmMedium>
      </UIButton>
    </div>
  </div>
</template>
