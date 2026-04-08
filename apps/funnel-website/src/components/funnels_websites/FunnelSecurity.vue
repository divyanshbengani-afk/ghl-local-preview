<script lang="ts" setup>
import { useEvent } from '@/composition/useEvent'
import { useVueI18n } from '@/plugin/vue-i18n'
import { FunnelServices } from '@/service/FunnelService'
import {
  Pencil02Icon,
  PlusIcon,
  Trash01Icon,
} from '@gohighlevel/ghl-icons/24/outline'
import {
  UIActionDropdown,
  UIButton,
  UITable,
  UITextMdMedium,
  UITextSmNormal,
  renderIcon,
} from '@gohighlevel/ghl-ui'
import { unwrapValue } from '@platform-ui/vue-compat-utils'
import { computed, h, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'
import { SecurityHeader } from '../../types/Funnel'
import DeleteConfirmModal from '../common/DeleteConfirmModal.vue'
import AddUpdateCustomHeaderModal from './AddUpdateCustomHeaderModal.vue'
const showModal = ref(false)
const showDeleteModal = ref(false)
const router = useRouter()
const t = useVueI18n()
const securityHeaders = ref([] as SecurityHeader[])
const selected = ref()
const loaded = ref(false)
const { sendNotification } = useEvent()

const columnsHeading = [
  {
    title: `${t('Header')}`,
    key: 'key',
    width: '35%',
    render(row) {
      return h(
        UITextSmNormal,
        {},
        {
          default: () => row.key || '-',
        }
      )
    },
  },
  {
    title: `${t('common.value')}`,
    key: 'value',
    width: '55%',
    render(row) {
      return h(
        UITextSmNormal,
        {},
        {
          default: () => row.value || '-',
        }
      )
    },
  },
  {
    title: '',
    key: 'actions',
    render(row) {
      return h(
        UIActionDropdown,
        {
          options: generateRowActions(),
          onSelect: action => dropDownActionChange(action, row),
          id: 'table1-drop',
        },
        {}
      )
    },
  },
]

const generateRowActions = () => {
  return [
    {
      label: `${t('common.edit')}`,
      key: 'edit',
      icon: renderIcon(Pencil02Icon),
    },
    {
      label: `${t('common.delete')}`,
      key: 'delete',
      icon: renderIcon(Trash01Icon),
    },
  ]
}

const dropDownActionChange = (option: string, row: SecurityHeader) => {
  selected.value = row
  if (option === 'edit') {
    showDeleteModal.value = false
    showModal.value = true
  } else if (option === 'delete') {
    showModal.value = false
    showDeleteModal.value = true
  }
}

const funnelId = computed(() => {
  return unwrapValue(router?.currentRoute)?.params?.funnel_id
})

const locationId = computed(() => {
  return unwrapValue(router?.currentRoute)?.params?.location_id
})

const close = () => {
  showModal.value = false
  selected.value = undefined
}

const createSecurityHeader = async (header: SecurityHeader) => {
  try {
    await FunnelServices.createSecurityHeader({
      locationId: locationId.value,
      funnelId: funnelId.value,
      ...header,
    })
    securityHeaders.value.push(header)
    selected.value = undefined
  } catch (error) {
    console.error(error)
    sendNotification({
      title: t('common.errorCreating'),
      description: t('headers.failedToCreate'),
      type: 'error',
    })
    selected.value = undefined
  }
}

const updateSecurityHeader = async (header: SecurityHeader) => {
  try {
    await FunnelServices.updateSecurityHeader({
      locationId: locationId.value,
      funnelId: funnelId.value,
      ...header,
    })
    const index = securityHeaders.value.findIndex(
      item => item.key === header.key
    )
    if (index > -1) securityHeaders.value[index] = header

    selected.value = undefined
  } catch (error) {
    console.error(error)
    sendNotification({
      title: t('common.errorUpdating'),
      description: t('headers.failedToUpdate'),
      type: 'error',
    })
    selected.value = undefined
  }
}

const deleteSecurityHeader = async (key: string) => {
  try {
    await FunnelServices.deleteSecurityHeader({
      locationId: locationId.value,
      funnelId: funnelId.value,
      key,
    })
    const index = securityHeaders.value.findIndex(item => item.key === key)
    if (index > -1) securityHeaders.value.splice(index, 1)
    selected.value = undefined
    showDeleteModal.value = false
  } catch (error) {
    console.error(error)
    sendNotification({
      title: t('common.errorDeleting'),
      description: t('headers.failedToDelete'),
      type: 'error',
    })
    selected.value = undefined
    showDeleteModal.value = false
  }
}

const cancelDelete = () => {
  selected.value = undefined
  showDeleteModal.value = false
}

onMounted(async () => {
  try {
    const { data } = await FunnelServices.getSecurityHeaders({
      locationId: locationId.value,
      funnelId: funnelId.value,
    })
    securityHeaders.value = data.securityHeaders || []
    loaded.value = true
  } catch (error) {
    console.error(error)
    sendNotification({
      title: t('common.errorFetching'),
      description: t('headers.failedtoFetch'),
      type: 'error',
    })
    securityHeaders.value = []
    loaded.value = true
  }
})
</script>
<template>
  <div>
    <div class="flex items-center justify-between pt-5 pb-3">
      <UITextMdMedium class="text-gray-800">{{
        t('headers.securityHeaders')
      }}</UITextMdMedium>
      <UIButton id="add-security-header-button" @click="showModal = true">
        <PlusIcon class="h-4 w-4 mr-2"></PlusIcon>
        {{ t('addSecurityHeader') }}
      </UIButton>
    </div>
    <UITable
      :columns="columnsHeading"
      :data="securityHeaders"
      :enableTextSearch="false"
      id="security-headers-table"
      :showSizePicker="false"
      :hideBorder="false"
      :hideCellBorder="false"
      :hideHeadingBorder="false"
      :loading="!loaded"
    >
      <template #pagination></template>
    </UITable>
  </div>
  <AddUpdateCustomHeaderModal
    :header="selected"
    :show="showModal"
    @add="createSecurityHeader"
    @update="updateSecurityHeader"
    @close="close()"
  />
  <DeleteConfirmModal
    :id="selected?.key"
    :show="showDeleteModal"
    @cancel="cancelDelete()"
    @remove="deleteSecurityHeader"
  />
</template>
<style>
td[data-col-key='actions']
  .n-button--default-type:not(.hl-icon-only):not(.hl-active-btn) {
  background-color: transparent !important;
  padding: 0 !important;
}

td[data-col-key='actions'] .n-button--default-type:not(.hl-icon-only):hover {
  background-color: #d0d5dd !important;
}
</style>
