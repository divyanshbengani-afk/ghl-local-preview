<script lang="ts" setup>
import { useVueI18n } from '@/plugin/vue-i18n'
import { FunnelPage } from '@/types'
const t = useVueI18n()

defineProps<{
  stats: any
  controlPage: FunnelPage
  variationPage: FunnelPage
}>()
</script>
<template>
  <!-- GHL UI table component is not suitable for this use case -->
  <table class="split-stats-table">
    <tbody>
      <tr>
        <td>{{ t('common.control') }}</td>
        <td></td>
        <td>{{ t('common.variation') }}</td>
      </tr>
      <tr>
        <td>{{ stats[controlPage._id].pageViewsUnique || '-' }}</td>
        <td>{{ t('common.pageView').toUpperCase() }}</td>
        <td>{{ stats[variationPage._id].pageViewsUnique || '-' }}</td>
      </tr>
      <tr class="table-spacer">
        <td></td>
      </tr>
      <tr>
        <td>
          {{
            stats[controlPage._id].optinsAll
              ? stats[controlPage._id].optinsAll
              : '-'
          }}
        </td>
        <td>{{ t('common.optins') }}</td>
        <td>
          {{
            stats[variationPage._id].optinsAll
              ? stats[variationPage._id].optinsAll
              : '-'
          }}
        </td>
      </tr>
      <tr class="table-spacer">
        <td></td>
      </tr>
      <tr>
        <td>
          {{
            stats[controlPage._id].optinsRate
              ? stats[controlPage._id].optinsRate + '%'
              : '-'
          }}
        </td>
        <td>{{ t('common.optinRate') }}</td>
        <td>
          {{
            stats[variationPage._id].optinsRate
              ? stats[variationPage._id].optinsRate + '%'
              : '-'
          }}
        </td>
      </tr>
      <tr class="table-spacer">
        <td></td>
      </tr>
      <tr>
        <td>
          {{
            stats[controlPage._id].saleCount
              ? stats[controlPage._id].saleCount
              : '-'
          }}
        </td>
        <td>{{ t('common.sales') }}</td>
        <td>
          {{
            stats[variationPage._id].saleCount
              ? stats[variationPage._id].saleCount
              : '-'
          }}
        </td>
      </tr>
      <tr class="table-spacer">
        <td></td>
      </tr>
      <tr>
        <td>
          {{
            stats[controlPage._id].saleRate
              ? stats[controlPage._id].saleRate + '%'
              : '-'
          }}
        </td>
        <td>{{ t('common.salesRate') }}</td>
        <td>
          {{
            stats[variationPage._id].saleRate
              ? stats[variationPage._id].saleRate + '%'
              : '-'
          }}
        </td>
      </tr>
      <tr class="table-spacer">
        <td></td>
      </tr>
      <tr>
        <td>
          {{
            stats[controlPage._id].earningsPerPageViewUnique
              ? '$' + stats[controlPage._id].earningsPerPageViewUnique
              : '-'
          }}
        </td>
        <td>{{ t('common.earnings') }}</td>
        <td>
          {{
            stats[variationPage._id].earningsPerPageViewUnique
              ? '$' + stats[variationPage._id].earningsPerPageViewUnique
              : '-'
          }}
        </td>
      </tr>
    </tbody>
  </table>
</template>
<style>
.split-stats-table {
  width: 100%;
  border-collapse: separate;
  border-spacing: 0;
}
.tr .table-spacer {
  display: block;
  background: none !important;
  height: 5px;
  width: 100%;
}
</style>
