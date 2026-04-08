<script lang="ts" setup>
import { useVueI18n } from '@/plugin/vue-i18n'
import { FunnelPage } from '@/types'
import { RefreshCcw01Icon } from '@gohighlevel/ghl-icons/24/outline'
import {
  renderIcon,
  UIActionDropdown,
  UIContentWrap,
  UITable,
  UITextXsMedium,
} from '@gohighlevel/ghl-ui'
import dayjs from 'dayjs'
import { h, inject, onMounted, ref, watch } from 'vue'

const props = defineProps<{
  pages: FunnelPage[]
}>()

const emit = defineEmits<{
  (e: 'restorePage', payload: FunnelPage): void
}>()

const locale = inject<any>('locale')

const t = useVueI18n()
const perPage = ref(10)
const page = ref(1)
const totalPages = ref(0)
const pagesPerPage = ref([])
const selectedPage = ref()

onMounted(() => {
  getTableData()
})

const getTableData = () => {
  totalPages.value = Math.ceil(props.pages?.length / perPage.value)
  pagesPerPage.value = props.pages.slice(page.value - 1, perPage.value)
  if (totalPages.value < page.value) {
    page.value = 1
  }
}

const columnsHeading = [
  {
    title: `${t('common.name')}`,
    key: 'name',
    render(row) {
      return h(
        UITextXsMedium,
        {},
        {
          default: () => row.name || '-',
        }
      )
    },
  },
  {
    title: `${t('common.created')}`,
    key: 'dateAdded',
    render(row) {
      return h(
        UITextXsMedium,
        {},
        {
          default: () => dayjs(row.dateAdded).format('MMM DD, YYYY hh:mm A'),
        }
      )
    },
  },
  {
    title: `${t('common.archived')}`,
    key: 'updatedAt',
    render(row) {
      return h(
        UITextXsMedium,
        {},
        {
          default: () => dayjs(row.updatedAt).format('MMM DD, YYYY hh:mm A'),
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
      label: `${t('common.restore')}`,
      key: 'restore',
      icon: renderIcon(RefreshCcw01Icon),
    },
  ]
}

const dropDownActionChange = (action, row) => {
  selectedPage.value = row
  switch (action) {
    case 'restore': {
      emit('restorePage', selectedPage.value)
      break
    }
    default:
      break
  }
}

const pageChange = change => {
  page.value = change
  pagesPerPage.value = props.pages.slice(
    (page.value - 1) * perPage.value,
    perPage.value * page.value
  )
}

watch(
  () => props.pages,
  () => {
    getTableData()
  }
)
</script>
<template>
  <div id="funnel-archived-list">
    <h3 class="archived-header">{{ t('funnel.archivedPages') }}</h3>
    <UIContentWrap class="p-0 text-black" :locale="locale">
      <UITable
        id="funnel-step-products"
        transparent
        :columns="columnsHeading"
        :pageCount="totalPages"
        :data="pagesPerPage"
        :enableTextSearch="false"
        @update:page="pageChange"
      >
      </UITable>
    </UIContentWrap>
  </div>
</template>
<style>
#funnel-archived-list .ghl-table-container {
  margin-top: 20px;
}
#funnel-archived-list td {
  padding: 10px 15px !important;
}
</style>
