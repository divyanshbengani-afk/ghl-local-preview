<script lang="ts" setup>
import config from '@/config'
import { FunnelStepsAvailable } from '@/types'
import { UIFormItem, UIInput, UISelect } from '@gohighlevel/ghl-ui'
import { PropType, h, ref, watch } from 'vue'
import { useVueI18n } from '../plugin/vue-i18n'
import { Domain } from '../service/DomainService'

const props = defineProps({
  domain: {
    type: Object as PropType<Domain>,
  },
  funnelStepsAvailable: {
    type: Array<FunnelStepsAvailable>,
  },
  isLoadingFunnelSteps: {
    type: Boolean,
  },
  rootDomain: {
    type: String,
  },
  subDomain: {
    type: String,
  },
  editingDomain: {
    type: Boolean,
  },
  isURLInvalid: {
    type: Boolean,
  },
  errorMessage: {
    type: String,
  },
  defaultPageSelectedOption: {
    type: String,
  },
  defaultErrorPageSelected: {
    type: String,
  },
})

const t = useVueI18n()
const formFields = ref({
  domainName: '',
  robotsTxtCode: props.domain?.robotsTxtCode,
})
const defaultPageSelectedValue = ref(props.defaultPageSelectedOption)
const defaultErrorPageSelectedValue = ref(props.defaultErrorPageSelected)

watch(
  () => [props.defaultPageSelectedOption, props.defaultErrorPageSelected],
  newValue => {
    if (newValue) {
      defaultPageSelectedValue.value = props.defaultPageSelectedOption
      defaultErrorPageSelectedValue.value = props.defaultErrorPageSelected
    }
  }
)
const defaultPageTooltip = {
  text: () => h('b', { class: 'w-48 block' }, `${t('modals.defaultPageInfo')}`),
}
const errorPageTooltip = {
  text: () =>
    h('b', { class: 'w-48 block' }, `${t('modals.defaultErrorPageInfo')}`),
}
</script>
<template>
  <div>
    <UIFormItem
      v-if="editingDomain && domain?.defaultDomain !== false"
      :label="t('modals.defaultPage')"
      :tooltip="defaultPageTooltip"
      data-testid="default-page-form-item"
    >
      <UISelect
        id="defaultPage"
        data-testid="default-page-select"
        filterable
        clearable
        v-model:value="defaultPageSelectedValue"
        :options="funnelStepsAvailable"
        :loading="isLoadingFunnelSteps"
        :placeholder="`${t('modals.selectDefaultPage')}`"
        :size="'medium'"
        @update:value="e => $emit('setDefaultPage', e)"
        :aria-label="t('modals.selectDefaultPage')"
        role="combobox"
      />
    </UIFormItem>
    <UIFormItem
      v-if="editingDomain && domain?.defaultDomain !== false"
      :label="t('modals.setDefault404')"
      :tooltip="errorPageTooltip"
    >
      <UISelect
        id="errorPage"
        filterable
        clearable
        v-model:value="defaultErrorPageSelectedValue"
        :options="funnelStepsAvailable"
        :loading="isLoadingFunnelSteps"
        :placeholder="t('placeHolders.selectErrorPage')"
        :size="'medium'"
        @update:value="e => $emit('setDefaultErrorPage', e)"
      />
    </UIFormItem>
    <UIFormItem
      v-else
      :label="`${t('modals.addYourOwnDomain')}`"
      path="domainName"
      data-testid="domain-name-form-item"
      :aria-label="t('modals.addYourOwnDomain')"
    >
      <UIInput
        id="domainName"
        data-testid="domain-name-input"
        v-model="formFields.domainName"
        :placeholder="t('placeHolders.addDomainPlaceHolder')"
        @input="e => $emit('input:formFields', { domainName: e })"
        aria-required="true"
        :aria-label="t('placeHolders.addDomainPlaceHolder')"
      />
    </UIFormItem>
    <p
      class="mb-2"
      v-if="!editingDomain"
      v-html="
        t('modals.addDomainNote', {
          serverIPAddress: config.serverIPAddress,
          cnameRedirectURL: config.cnameRedirectURL,
          subDomain,
          rootDomain,
        })
      "
    />
    <UIFormItem
      :label="t('modals.robotsTxtCode')"
      path="robotsTxtCode"
      data-testid="robots-txt-form-item"
    >
      <UIInput
        id="robotsTxtCode"
        data-testid="robots-txt-input"
        type="textarea"
        v-model="formFields.robotsTxtCode"
        :placeholder="t('placeHolders.addRobotsTxtCode')"
        @input="e => $emit('input:formFields', { robotsTxtCode: e })"
        :aria-label="t('modals.robotsTxtCode')"
      />
    </UIFormItem>
  </div>
</template>
