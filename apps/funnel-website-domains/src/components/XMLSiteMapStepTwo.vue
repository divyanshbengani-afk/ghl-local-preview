<script lang="ts" setup>
import { Pencil02Icon, Trash01Icon } from '@gohighlevel/ghl-icons/24/outline'
import {
  renderIcon,
  UIActionDropdown,
  UIDatepicker,
  UIInput,
  UITable,
  UITextSmMedium,
} from '@gohighlevel/ghl-ui'
import { h, ref, watch } from 'vue'
import { useVueI18n } from '../plugin/vue-i18n'

import { CustomMapping } from '../types'

const props = defineProps({
  customMapping: {
    type: Array<CustomMapping>,
  },
  customMappingIdToEdit: {
    type: Number,
  },
})

const emit = defineEmits(['delete:customMapping', 'edit:customMapping'])

const t = useVueI18n()
const selectedCustomMapping = ref({ id: props.customMappingIdToEdit })
watch(
  () => props.customMappingIdToEdit,
  newValue => {
    if (newValue) selectedCustomMapping.value = { id: newValue }
  }
)

const columnsHeading = [
  {
    title: `${t('modals.customPath')}`,
    key: 'path',
    render(row) {
      return selectedCustomMapping.value?.id === row.id
        ? h(
            UIInput,
            {
              value: row.path,
              type: 'text',
              placeholder: t('placeHolders.customPathExample'),
              onInput: e =>
                emit(
                  'edit:customMapping',
                  e,
                  selectedCustomMapping.value,
                  'path'
                ),
              'data-testid': `path-input-${row.id}`,
              'aria-label': t('aria.editCustomPath'),
            },
            {
              default: () => '',
            }
          )
        : h(
            UITextSmMedium,
            {
              'data-testid': `path-text-${row.id}`,
              role: 'cell',
            },
            {
              default: () => row.path,
            }
          )
    },
  },
  {
    title: `${t('modals.lastModified')}`,
    key: 'lastMod',
    render(row) {
      return selectedCustomMapping.value?.id === row.id
        ? h(
            UIDatepicker,
            {
              value: new Date(row.lastMod),
              onChange: e =>
                emit(
                  'edit:customMapping',
                  e,
                  selectedCustomMapping.value,
                  'lastMod'
                ),
            },
            {
              default: () => '',
            }
          )
        : h(
            UITextSmMedium,
            {},
            {
              default: () => row.lastMod,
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

const dropDownActionChange = (action, row) => {
  selectedCustomMapping.value = row
  switch (action) {
    case 'edit':
      break
    case 'delete':
      emit('delete:customMapping', row)
      break
    default:
      break
  }
}
</script>

<template>
  <div id="customMapping">
    <UITable
      id="customMapping-list"
      data-testid="custom-mapping-table"
      transparent
      :columns="columnsHeading"
      :data="customMapping"
      :enableTextSearch="false"
      role="grid"
      :aria-label="t('aria.customXmlSitemapMappings')"
    >
    </UITable>
  </div>
</template>
<style>
#customMapping .ghl-table-footer {
  display: none;
}
#customMapping .table-container.ghl-transparent-heading .ghl-table-container {
  border: none !important;
  box-shadow: none !important;
}
#customMapping .n-date-picker {
  width: 135px;
}
#customMapping .table-container table thead tr th,
#customMapping .table-container .n-data-table .n-data-table-th,
#customMapping .table-container .n-data-table .n-data-table-td {
  padding: 8px !important;
}
</style>
