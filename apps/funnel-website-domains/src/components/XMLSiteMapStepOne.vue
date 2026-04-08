<script lang="ts" setup>
import { Funnel } from '@/service/DomainService'
import {
  UICheckbox,
  UICollapse,
  UICollapseItem,
  UITag,
} from '@gohighlevel/ghl-ui'

import { findIndex, merge } from 'lodash'
import { h } from 'vue'
import { useVueI18n } from '../plugin/vue-i18n'

const t = useVueI18n()

const props = defineProps({
  funnelsData: {
    type: Array<Funnel>,
  },
})

const emit = defineEmits(['onSelectPage', 'onSelectFunnel', 'onSelectAllPages'])

const renderHeader = (funnel: Funnel) => {
  const title = funnel.name

  const child = [
    h(UICheckbox, {
      id: funnel.id,
      checked: funnel.selected,
      onClick: e => onSelectAllPages(!funnel.selected, funnel.id, e),
    }),
    h('div', { class: `ml-2`, innerHTML: title }),
    h(UITag, {
      type: 'success',
      class: 'ml-2',
      innerHTML: funnel.children.length,
    }),
  ]

  return h(
    'div',
    {
      class: `flex items-center m-w-200`,
    },
    child
  )
}

// Triggered when funnel is selected/unselected, this will select funnel and all pages of the funnel
const onSelectAllPages = (isChecked: boolean, funnelId: string, e: any) => {
  if (!isChecked) {
    e.stopPropagation()
  }
  const funnelIndex = findIndex(props.funnelsData, { id: funnelId })
  onSelectFunnel(funnelIndex, isChecked)
  emit('onSelectAllPages', isChecked, funnelId)
}

// Triggered when a page is selected/unselected
const onSelectPage = (params: {
  isChecked: boolean
  funnelId: string
  pageId: string
}) => {
  const { isChecked, funnelId, pageId } = params
  // Get selected funnel index
  const funnelIndex = findIndex(props.funnelsData, { id: funnelId })
  // Get selected funnel page index
  const pageIndex = findIndex(props.funnelsData[funnelIndex].children, {
    id: pageId,
  })

  // create page object with new value
  const updatedPageObject = merge(
    {},
    props.funnelsData[funnelIndex].children[pageIndex],
    {
      selected: isChecked,
    }
  )

  // Update page object
  emit('onSelectPage', funnelIndex, pageIndex, updatedPageObject)

  // If page that is selected
  const atLeastOnePageSelected = props.funnelsData[funnelIndex].children.find(
    child => child.selected === true
  )
  // If at least one page is selected, then select funnel also
  if (atLeastOnePageSelected && !props.funnelsData[funnelIndex].selected)
    onSelectFunnel(funnelIndex, true)
  // If no page is selected, then unselect funnel
  else if (!atLeastOnePageSelected) onSelectFunnel(funnelIndex, false)
}

// To select funnel and update the funnels data
const onSelectFunnel = (funnelIndex: number, isChecked: boolean) => {
  const updatedFunnelObject = merge({}, props.funnelsData[funnelIndex], {
    selected: isChecked,
  })
  emit('onSelectFunnel', funnelIndex, updatedFunnelObject)
}
</script>
<template>
  <UICollapse
    :displayDirective="'show'"
    arrowPlacement="right"
    data-testid="xml-sitemap-collapse"
    role="tree"
  >
    <UICollapseItem
      v-for="funnel in funnelsData"
      :key="funnel.id"
      :id="funnel.id"
      :name="funnel.id"
      :title="renderHeader(funnel)"
      :data-testid="`funnel-item-${funnel.id}`"
      role="treeitem"
    >
      <div
        v-for="page in funnel.children"
        :key="page.id"
        class="flex my-2 funnel-page"
        :data-testid="`page-item-${page.id}`"
        role="treeitem"
      >
        <UICheckbox
          :checked="page.selected"
          @update:checked="
            e =>
              onSelectPage({
                isChecked: e,
                funnelId: funnel.id,
                pageId: page.id,
              })
          "
          :id="page.id"
          :data-testid="`page-checkbox-${page.id}`"
          :aria-label="t('aria.selectPage', { pageName: page.name })"
        />
        <div class="ml-2">{{ page.name }}</div>
      </div>
    </UICollapseItem>
  </UICollapse>
</template>
<style>
#xml-modal .n-collapse-item__header-main {
  background: #e8f3fe;
  padding: 8px 11px;
  margin-bottom: 3px;
  border-radius: 4px;
  justify-content: space-between;
}

#xml-modal
  .n-collapse-item__content-wrapper
  #xml-modal.n-collapse-item__content-inner {
  padding-top: 0;
  margin: 0;
}
#xml-modal .n-collapse-item__content-inner {
  padding: 0;
  margin-bottom: 3px;
  border-radius: 4px;
}
#xml-modal.n-collapse,
#xml-modal .n-collapse-item:not(:first-child) {
  border-top: 0px;
}
#xml-modal .n-collapse,
#xml-modal .n-collapse-item,
#xml-modal .n-collapse-item__header {
  padding: 0;
  margin: 0;
}
.funnel-page {
  background: #f2f7fa;
  padding: 3px 11px;
  border-radius: 4px;
}
</style>
