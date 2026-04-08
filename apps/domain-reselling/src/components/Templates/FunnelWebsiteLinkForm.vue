<script setup lang="ts">
import { useEvent } from '@/composition/useEvent'
import { useFunnelDomain } from '@/composition/useFunnelDomain'
import { useVueI18n } from '@/plugin/vue-i18n'
import { Domain } from '@/service/FunnelDomainService'
import { Funnel, FunnelServices } from '@/service/FunnelService'
import {
  UIButton,
  UICollapse,
  UICollapseItem,
  UIForm,
  UIFormItem,
  UIRadio,
  UIRadioGroup,
  UISelect,
  UITextLgMedium,
} from '@gohighlevel/ghl-ui'
import { computed, onMounted, reactive, ref } from 'vue'
import { useRoute } from 'vue-router'
const emit = defineEmits<{
  (e: 'success'): void
}>()

const props = defineProps<{
  domainDetails?: Domain
}>()

const t = useVueI18n()
const { addDomainForFunnelOrErrorPage, initialDomainUpdate } = useFunnelDomain()
const { sendNotification, delay } = useEvent()
const formRef = ref()
const funnelList = ref<Funnel[]>([])
const isLoadingFunnels = ref(false)
const form = reactive({
  selectedType: 'funnel',
  funnel: null,
  step: null,
  errorPage: null,
})

const formRules = {
  selectedType: {
    required: true,
    trigger: 'blur',
  },
  funnel: {
    required: false,
    trigger: 'blur',
  },
  step: {
    required: false,
    trigger: 'blur',
  },
  errorPage: {
    required: false,
    trigger: 'blur',
  },
}
const isLinkingDomain = ref(false)
const route = useRoute()
const locationId = route?.params?.location_id ?? '' as string

const fetchFunnels = async () => {
  try {
    isLoadingFunnels.value = true
    const { data } = await FunnelServices.fetchFunnels({ locationId })
    funnelList.value = data.funnels ?? []
  } catch (error) {
    console.error('Error while fetching funnels', error)
  } finally {
    isLoadingFunnels.value = false
  }
}

const onChangeType = () => {
  form.funnel = null
}

const onChangeFunnelType = (id: string) => {
  form.step = null
  const funnel = funnelList.value.find(f => f._id === id)
  if (funnel) {
    form.step = funnel?.steps?.[0]?.id ?? null
  }
}

const onSubmitForm = async () => {
  try {
    isLinkingDomain.value = true
    await formRef.value?.getForm()?.validate()
    if (form.funnel || form.errorPage) {
      const funnel = funnelList.value.find(f => f._id === form.funnel)
      if (funnel) {
        await addDomainForFunnelOrErrorPage({
          domain: props.domainDetails,
          page: {
            id: form.funnel,
            stepId: form.step,
            funnelId: form.funnel,
            label: ``,
            value: form.funnel,
          },
          createNewLookups: !funnel.domainId || funnel.domainId.length === 0, // If no domain is attached to the funnel create new lookups
        })
      }

      const errorFunnelPage = filterFunnelList.value.errorPageList.find(
        e => e.id === form.errorPage
      )

      if (
        errorFunnelPage &&
        funnel?._id !== errorFunnelPage?.funnelId &&
        !errorFunnelPage.domainId
      ) {
        await addDomainForFunnelOrErrorPage({
          domain: props.domainDetails,
          page: errorFunnelPage,
          createNewLookups:
            !errorFunnelPage.domainId || errorFunnelPage.domainId.length === 0, // If no domain is attached to the funnel create new lookups
        })
      }

      if (props.domainDetails?.defaultDomain && (funnel || errorFunnelPage)) {
        const defaultPage = funnel
          ? {
              id: form.funnel,
              stepId: form.step,
              funnelId: form.funnel,
              label: ``,
              value: form.funnel,
            }
          : {}
        const errorPage = errorFunnelPage
          ? {
              id: form.errorPage,
              stepId: errorFunnelPage.stepId,
              funnelId: errorFunnelPage.funnelId,
              label: ``,
              value: form.errorPage,
            }
          : {}
        await initialDomainUpdate({
          companyId: props.domainDetails.companyId,
          locationId,
          url: props.domainDetails.url,
          defaultPage: defaultPage?.stepId,
          errorPage: errorPage?.stepId,
          id: props.domainDetails._id,
          defaultPageSelectedOption: defaultPage as any,
        })
      }
    }

    await delay(2000)

    emit('success')
  } catch (err) {
    sendNotification({
      title: t('somethingWentWrongErrorMessage'),
      type: 'error',
    })
    console.error('Error linking domain', err)
  } finally {
    isLinkingDomain.value = false
  }
}

const filterFunnelList = computed(() => {
  const errorPageList = funnelList.value.reduce((allSteps, f) => {
    const parsedFunnelSteps =
      f?.steps?.map(s => ({
        id: `${f._id}-${s.id}`,
        stepId: s.id,
        funnelId: f._id,
        label: `${f.name} / ${s.name}`,
        value: `${f._id}-${s.id}`,
        domainId: f.domainId,
      })) ?? []
    return [...allSteps, ...parsedFunnelSteps]
  }, [])

  const funnelOptions = funnelList.value.reduce((acc, data) => {
    const { _id, name, type, isStoreActive, steps } = data

    if (
      (form.selectedType === 'funnel' && type === 'funnel') ||
      (form.selectedType === 'store' && type === 'website' && isStoreActive) ||
      (form.selectedType === 'blog' && type === 'blog') ||
      (form.selectedType === 'website' && type === 'website') ||
      (form.selectedType === 'webinar' && type === 'webinar')
    ) {
      acc.push({ id: _id, label: name, value: _id, steps })
    }

    return acc
  }, [])

  const stepsOptions = funnelOptions
    .filter(opt => opt.id === form.funnel)
    .reduce((acc, data) => {
      const { steps } = data

      const options =
        steps?.map(step => ({
          id: step.id,
          label: step.name,
          value: step.id,
        })) ?? []
      return [...acc, ...options]
    }, [])

  return {
    errorPageList,
    funnelOptions,
    stepsOptions,
  }
})

onMounted(async () => {
  await fetchFunnels()
})
</script>

<template>
  <UITextLgMedium class="mt-3 mb-2">{{
    t('domainAddedSuccessfully', {
      domain: props.domainDetails?.url,
    })
  }}</UITextLgMedium>
  <UIForm
    class="pt-3"
    id="funnel-website-link-form"
    ref="formRef"
    :rules="formRules"
    :model="form"
  >
    <UIFormItem :label="t('selectType')" path="selectedType">
      <UIRadioGroup
        v-model:value="form.selectedType"
        class="flex gap-3"
        @update:value="onChangeType"
      >
        <UIRadio id="funnel" :label="t('funnel')" value="funnel" />
        <UIRadio id="website" :label="t('website')" value="website" />
        <UIRadio id="store" :label="t('store')" value="store" />
        <UIRadio id="blog" :label="t('blog')" value="blog" />
        <UIRadio id="webinar" :label="t('webinar')" value="webinar" />
      </UIRadioGroup>
    </UIFormItem>
    <UIFormItem
      :label="t('linkDomainWithFunnel', { type: form.selectedType })"
      path="funnel"
    >
      <UISelect
        id="selectFunnel"
        :placeholder="t('linkDomainWithFunnel', { type: form.selectedType })"
        v-model:value="form.funnel"
        :loading="isLoadingFunnels"
        :options="filterFunnelList.funnelOptions"
        filterable
        :size="'medium'"
        @update:value="onChangeFunnelType"
      />
    </UIFormItem>
    <UIFormItem
      :label="t('selectFunnelStepOrPage')"
      path="step"
      v-if="form.funnel && domainDetails?.defaultDomain"
    >
      <UISelect
        id="selectStep"
        :placeholder="t('selectFunnelStepPlaceholder')"
        v-model:value="form.step"
        :loading="isLoadingFunnels"
        :options="filterFunnelList.stepsOptions"
        filterable
        :size="'medium'"
      />
    </UIFormItem>
    <UICollapse
      :displayDirective="'show'"
      arrowPlacement="left"
      v-if="domainDetails?.defaultDomain"
    >
      <UICollapseItem :title="t('additionalOptions')" id="addition-options">
        <UIFormItem :label="t('setDefault404')" path="errorPage">
          <UISelect
            id="selectErrorPage"
            filterable
            :loading="isLoadingFunnels"
            v-model:value="form.errorPage"
            :options="filterFunnelList.errorPageList"
            :placeholder="t('selectErrorPagePlaceholder')"
            :size="'medium'"
          />
        </UIFormItem>
      </UICollapseItem>
    </UICollapse>
    <div class="flex justify-end mt-5">
      <UIButton
        id="submit"
        data-testid="submit-funnel-website-link"
        :loading="isLinkingDomain"
        type="primary"
        size="medium"
        @click="onSubmitForm"
      >
        {{ t('proceedToFinish') }}
      </UIButton>
    </div>
  </UIForm>
</template>

<style scoped></style>
