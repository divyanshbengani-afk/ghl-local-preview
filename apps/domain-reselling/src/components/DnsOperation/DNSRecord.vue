<script setup lang="ts">
import { useUtils } from '@/composition/useUtils'
import { secondsToReadableFormat } from '@/helper/utility'
import { useVueI18n } from '@/plugin/vue-i18n'
import {
  DomainRecordResponseInterface,
  DomainService,
} from '@/service/DomainService'
import { DnsRecord, DnsRecordTypeENUM } from '@/types/domain'
import { DomainHub } from '@/types/domain-hub'
import {
  Edit02Icon,
  PlusIcon,
  Trash01Icon,
} from '@gohighlevel/ghl-icons/24/outline'
import {
  renderIcon,
  UIActionDropdown,
  UIButton,
  UISelect,
  UITable,
  UITag,
  UITextLgMedium,
  UITextMdMedium,
  UITextSmNormal,
  UITooltip,
} from '@gohighlevel/ghl-ui'
import { debounce } from 'lodash'
import { h, onMounted, ref } from 'vue'
import AddEditRecordModal from './AddEditRecordModal.vue'
import DeleteRecordModal from './DeleteRecordModal.vue'

const props = withDefaults(
  defineProps<{
    domainDetails: DomainHub
    pendingZone?: boolean
  }>(),
  {
    pendingZone: false,
  }
)

const { getRootOrSubdomain } = useUtils()
const page = ref(1)
const limit = 10
const t = useVueI18n()
const loading = ref(false)
const searchText = ref('')
const selectedDnsRecordDetails = ref<DnsRecord>()
const showAddEditForm = ref(false)
const showDeleteModal = ref(false)
const selectedType = ref<DnsRecordTypeENUM | undefined>(undefined)

const supportedTypes: Array<{
  label: string
  value: DnsRecordTypeENUM
}> = [
  DnsRecordTypeENUM.A,
  DnsRecordTypeENUM.CNAME,
  DnsRecordTypeENUM.AAAA,
  DnsRecordTypeENUM.TXT,
  DnsRecordTypeENUM.MX,
].map(type => ({
  value: type,
  label: type,
}))

const columnsHeading = [
  {
    title: t('type'),
    key: 'type',
    width: '15%',
    render(rowData: DnsRecord) {
      return rowData?.type
    },
  },
  {
    title: t('name'),
    key: 'name',
    width: '20%',
    render(rowData: DnsRecord) {
      return getRootOrSubdomain(rowData?.name)
    },
  },
  {
    title: t('content'),
    key: 'content',
    render(rowData: DnsRecord) {
      return h('div', { class: 'flex gap-1' }, [
        h(UITextSmNormal, {}, { default: () => rowData?.content }),
        rowData?.priority
          ? h(
              UITooltip,
              {
                placement: 'top',
              },
              {
                default: () => t('priority'),
                trigger: () =>
                  h(
                    UITag,
                    {
                      type: 'primary',
                      size: 'small',
                      round: false,
                      bordered: false,
                      class: 'rounded-md',
                    },
                    {
                      default: () => rowData.priority,
                    }
                  ),
              }
            )
          : '',
      ])
    },
  },
  {
    title: t('ttl'),
    key: 'ttl',
    width: '10%',
    render(rowData: DnsRecord) {
      return secondsToReadableFormat(rowData?.ttl)
    },
  },
  {
    title: '',
    key: 'actions',
    align: 'center',
    width: '5%',
    render(rowData: DnsRecord) {
      return h(UIActionDropdown, {
        options: [
          {
            label: t('edit'),
            key: 'edit',
            icon: renderIcon(Edit02Icon),
          },
          {
            label: t('delete'),
            key: 'delete',
            icon: renderIcon(Trash01Icon),
          },
        ],
        onSelect: (val: string) => {
          selectedDnsRecordDetails.value = rowData
          if (val === 'edit') {
            showAddEditForm.value = true
          } else if (val === 'delete') {
            showDeleteModal.value = true
          }
        },
        id: 'table1-drop',
      })
    },
  },
]

const records = ref<DomainRecordResponseInterface>({
  data: [],
  count: 0,
  totalPages: 0,
})

const fetchDomainRecords = async () => {
  try {
    loading.value = true
    const { data } = await DomainService.fetchRecords(props.domainDetails._id, {
      limit,
      page: page.value,
      search: searchText.value,
      pendingZone: props.pendingZone,
      type: selectedType.value || undefined,
    })
    records.value = data
  } catch (error) {
    console.error(error)
  } finally {
    loading.value = false
  }
}
const pageChange = async (val: number) => {
  page.value = val
  await fetchDomainRecords()
}
const onSearchTextChange = debounce(async () => {
  page.value = 1
  closeModal()
  await fetchDomainRecords()
}, 500)

const onTypeValueUpdate = async () => {
  page.value = 1
  await fetchDomainRecords()
}

const closeModal = () => {
  showAddEditForm.value = false
  showDeleteModal.value = false
  selectedDnsRecordDetails.value = undefined
}

onMounted(fetchDomainRecords)
</script>

<template>
  <UITable
    id="dns-records-table"
    data-testid="dns-records-table"
    transparent
    :columns="columnsHeading"
    :data="records.data"
    :enableTextSearch="true"
    v-model:search-text="searchText"
    :page="page"
    :pageSize="limit"
    :pageCount="records.totalPages"
    :searchInputPlaceholder="t('recordSearchPlaceholder')"
    :loading="loading"
    @update:page="pageChange"
    @update:search-text="onSearchTextChange"
    role="grid"
    :aria-label="t('dnsOperation.recordsTableAriaLabel')"
  >
    <template #filter-left>
      <UITextLgMedium
        class="text-gray-700"
        data-testid="dns-records-title"
        role="heading"
        aria-level="2"
        >{{ t('dnsRecords') }}</UITextLgMedium
      >
    </template>
    <template #filter-right-start>
      <!-- Dropdown Filter for DNS Record Type -->
      <div class="mr-2 w-[200px] flex-none">
        <UISelect
          id="dns-record-type-filter"
          :placeholder="t('filterBy') + ' ' + t('type')"
          :options="supportedTypes"
          v-model:value="selectedType"
          :reset-menu-on-options-change="false"
          :virtual-scroll="true"
          :to="'body'"
          clearable
          :aria-label="t('dnsOperation.recordTypeFilterAriaLabel')"
          @update:value="onTypeValueUpdate"
        />
      </div>
    </template>
    <template #filter-right-end>
      <UIButton
        id="add-record"
        data-testid="add-dns-record"
        type="primary"
        size="medium"
        class="ml-2"
        @click="showAddEditForm = true"
        :aria-label="t('dnsOperation.addRecordButtonAriaLabel')"
      >
        <PlusIcon class="w-5 h-5 mr-1" role="img" aria-hidden="true" />
        {{ t('addRecord') }}
      </UIButton>
    </template>
    <template #footer-left>
      <UITextSmMedium>{{
        t('totalRecords', { total: records.count })
      }}</UITextSmMedium>
    </template>
    <template #empty>
      <div
        class="flex flex-col items-center gap-5"
        data-testid="empty-dns-records"
        role="status"
        aria-live="polite"
      >
        <img
          src="../../../assets/svg/data-storage.svg"
          :alt="t('dnsOperation.emptyRecordsIllustrationAlt')"
        />
        <UITextSmNormal>{{ t('emptyDnsRecordState') }}</UITextSmNormal>
        <UIButton
          @click="showAddEditForm = true"
          id="add-record-empty"
          data-testid="add-dns-record-empty"
          type="default"
          size="large"
          :text="true"
          :aria-label="t('dnsOperation.addFirstRecordAriaLabel')"
        >
          <PlusIcon class="w-5 h-5 mr-1" aria-hidden="true" />
          <UITextMdMedium class="font-semibold">{{
            t('addRecord')
          }}</UITextMdMedium>
        </UIButton>
      </div>
    </template>
  </UITable>
  <DeleteRecordModal
    :showModal="showDeleteModal"
    :domainDetails="props.domainDetails"
    :recordDetails="selectedDnsRecordDetails"
    :pendingZone="props.pendingZone"
    @onClose="closeModal"
    @onSuccess="onSearchTextChange"
  />
  <AddEditRecordModal
    :showModal="showAddEditForm"
    :domainDetails="props.domainDetails"
    :recordDetails="selectedDnsRecordDetails"
    :pendingZone="props.pendingZone"
    @onClose="closeModal"
    @onSuccess="onSearchTextChange"
  />
</template>

<style scoped></style>
