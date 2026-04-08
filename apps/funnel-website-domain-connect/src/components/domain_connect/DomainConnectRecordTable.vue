<script name="DomainConnectRecordTable" setup lang="ts">
import { RecordTableInterface } from '@/types'
import { CheckCircleIcon, Copy01Icon } from '@gohighlevel/ghl-icons/24/outline'
import {
  UIButton,
  UIInput,
  UIInputGroup,
  UITextSmMedium,
} from '@gohighlevel/ghl-ui'
import { ref } from 'vue'
import { useVueI18n } from '../../plugin/vue-i18n'

defineProps<{
  recordTableData: RecordTableInterface[]
}>()

const t = useVueI18n()

const copyButtonId = ref<string>()
const copyText = async (text: string, id: string) => {
  try {
    await navigator.clipboard.writeText(text)
    copyButtonId.value = id
    setTimeout(() => {
      copyButtonId.value = undefined
    }, 2000)
  } catch (err) {
    console.error(err)
    copyButtonId.value = undefined
    window.alert(t('copiedToClipboardNotificationError'))
  }
}

const getRecordId = (key: 'host' | 'value', item: RecordTableInterface) => {
  return `${key}-${item.record}${item.host}${item.value}`
}
</script>

<template>
  <div
    class="grid grid-cols-8 gap-x-4 gap-y-3"
    role="table"
    :aria-label="t('dnsRecordsTableAriaLabel')"
    data-testid="dns-records-table"
  >
    <UITextSmMedium class="col-span-2" role="columnheader">{{
      t('record')
    }}</UITextSmMedium>
    <UITextSmMedium class="col-span-3" role="columnheader">{{
      t('host')
    }}</UITextSmMedium>
    <UITextSmMedium class="col-span-3" role="columnheader">{{
      t('requiredValue')
    }}</UITextSmMedium>

    <template v-for="item in recordTableData" :key="item.record + item.value">
      <UIInput
        class="col-span-2"
        :id="item.record + item.value"
        :disabled="true"
        :model-value="item.record"
        :data-testid="`record-type-${item.record}`"
        role="cell"
      />
      <div class="col-span-3" role="cell">
        <UIInputGroup>
          <UIInput
            :id="item.host + item.value"
            :model-value="item.host"
            :readonly="true"
            :data-testid="`host-value-${item.host}`"
            :aria-label="t('hostValueAriaLabel', { host: item.host || '-' })"
          />
          <UIButton
            @click="copyText(item.host, getRecordId('host', item))"
            :id="item.record + item.value"
            :data-testid="`copy-host-${item.host}`"
            :aria-label="t('copyHostAriaLabel', { host: item.host || '-' })"
          >
            <CheckCircleIcon
              class="w-6"
              v-if="copyButtonId === getRecordId('host', item)"
              aria-hidden="true"
            />
            <Copy01Icon class="w-6" v-else aria-hidden="true" />
          </UIButton>
        </UIInputGroup>
      </div>
      <div class="col-span-3" role="cell">
        <UIInputGroup>
          <UIInput
            :id="item.value"
            :model-value="item.value"
            :readonly="true"
            :data-testid="`record-value-${item.value}`"
            :aria-label="
              t('recordValueAriaLabel', { value: item.value || '-' })
            "
          />
          <UIButton
            @click="copyText(item.value, getRecordId('value', item))"
            :id="item.value"
            :data-testid="`copy-value-${item.value}`"
            :aria-label="t('copyValueAriaLabel', { value: item.value || '-' })"
          >
            <CheckCircleIcon
              class="w-6"
              v-if="copyButtonId === getRecordId('value', item)"
              aria-hidden="true"
            />
            <Copy01Icon class="w-6" v-else aria-hidden="true" />
          </UIButton>
        </UIInputGroup>
      </div>
    </template>
  </div>
</template>

<style lang="scss" scoped></style>
