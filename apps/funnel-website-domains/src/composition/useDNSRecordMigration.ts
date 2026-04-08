import {
  DOMAIN_CONNECT_PRODUCT_TYPES,
  DomainConnectPayload,
} from '@/types/domainConnect'
import {
  InfoCircleIcon,
  SwitchHorizontal01Icon,
} from '@gohighlevel/ghl-icons/24/outline'
import { UIButton, UITag, UITextXsMedium, UITooltip } from '@gohighlevel/ghl-ui'
import { h, inject } from 'vue'

import { Domain } from '@/service/DomainService'
import { useVueI18n } from '../plugin/vue-i18n'

export const useDNSRecordMigration = () => {
  const t = useVueI18n()
  const emitter = inject<any>('emitter')

  const isMigrationAllowed = (row: Domain) => {
    const releaseDate = new Date('2024-03-20').getTime()
    const dateAdded = new Date(row.dateAdded).getTime()
    const isNotMigrated = !(row?.isMigrated ?? false)

    return dateAdded < releaseDate && isNotMigrated
  }

  const openDomainConnect = (row: Domain) => {
    emitter.emit('domain-connect-show', {
      team: DOMAIN_CONNECT_PRODUCT_TYPES.FUNNELWEBSITE,
      prefillDomain: row?.url,
      migrateDomain: true,
    } as DomainConnectPayload)
  }

  const migrationStatusHeading = (row: Domain) => {
    return isMigrationAllowed(row)
      ? h(
          UITooltip,
          { placement: 'bottom', 'z-index': 100 },
          {
            trigger: () =>
              h(
                UITag,
                {
                  type: 'warning',
                  closable: false,
                  size: 'medium',
                  round: true,
                  bordered: true,
                  class: 'h-full py-1',
                },
                {
                  icon: () => h(InfoCircleIcon, { class: 'h-3 w-3' }),
                  default: () => t('migrations.info'),
                }
              ),
            default: () =>
              h('div', { class: 'w-[360px]' }, [
                h(UITextXsMedium, {}, [
                  t('migrations.header'),
                  ' (',
                  h(
                    'a',
                    {
                      href: 'https://help.leadconnectorhq.com/support/solutions/articles/155000002248-migration-of-existing-domains',
                      target: '_blank',
                      rel: 'noopener noreferrer',
                    },
                    t('migrations.setupInstruction')
                  ),
                  ')',
                ]),
                h(
                  UITextXsMedium,
                  { class: 'pt-2' },
                  t('migrations.listBenefits')
                ),
                h('ul', { class: 'list-disc mx-3' }, [
                  h('li', {}, h(UITextXsMedium, {}, t('migrations.benefit1'))),
                  h(
                    'li',
                    {},

                    h(UITextXsMedium, {}, t('migrations.benefit2'))
                  ),
                  h('li', {}, h(UITextXsMedium, {}, t('migrations.benefit3'))),
                ]),
                h(
                  UIButton,
                  {
                    id: 'migrate-domain',
                    size: 'small',
                    class: 'w-full my-3',
                    type: 'default',
                    onClick: () => openDomainConnect(row),
                  },
                  [
                    h(SwitchHorizontal01Icon, { class: 'w-5 h-5 mx-2' }),
                    h('div', {}, t('migrations.button')),
                  ]
                ),
              ]),
          }
        )
      : null
  }

  const migrationCTAHeading = (row: Domain) => {
    return isMigrationAllowed(row)
      ? h(
          UIButton,
          {
            id: 'migrate-domain-cta',
            'data-testid': `migrate-domain-${row._id}`,
            text: true,
            type: 'default',
            size: 'medium',
            circle: false,
            ghost: false,
            quaternary: false,
            class: 'w-full my-3 flex justify-center',
            onClick: () => openDomainConnect(row),
          },
          [
            h(SwitchHorizontal01Icon, { class: 'w-5 h-5 mx-2' }),
            h('div', {}, t('migrations.button')),
          ]
        )
      : null
  }

  return {
    migrationStatusHeading,
    migrationCTAHeading,
  }
}
