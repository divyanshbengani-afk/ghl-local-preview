import { FolderEntities, Funnel, FunnelServices } from '@/service/FunnelService'
import {
  AlertTriangleIcon,
  Copy02Icon,
  Edit02Icon,
  FolderIcon,
  Loading02Icon,
  MoveIcon,
  Share07Icon,
  Trash01Icon,
  Upload01Icon,
} from '@gohighlevel/ghl-icons/24/outline'
import {
  UIActionDropdown,
  UITag,
  UITextSmMedium,
  UITextXsMedium,
  renderIcon,
} from '@gohighlevel/ghl-ui'
import { computed, h, inject, ref, watch } from 'vue'
import { getSourceQueryFromPath } from '@/helper/utils'
import { useVueI18n } from '@/plugin/vue-i18n'
import { TemplateService } from '@/service/TemplateSevice'
import { FUNNEL_TYPE } from '@/types'
import dayjs from 'dayjs'
import { debounce } from 'lodash'
import { TableColumns } from 'naive-ui/es/data-table/src/interface'
import { DropdownMixedOption } from 'naive-ui/es/dropdown/src/interface'
import { v4 as uuidv4 } from 'uuid'
import { useRoute, useRouter } from 'vue-router'

// ── Performance mock helpers ──────────────────────────────────────────────────
const _perfCache = new Map<string, { views: number; optins: number; revenue: number }>()

const _mockPerf = (seed: string) => {
  if (_perfCache.has(seed)) return _perfCache.get(seed)!
  // Deterministic-ish numbers from the funnel ID string
  let n = 0
  for (let i = 0; i < seed.length; i++) n = (n * 31 + seed.charCodeAt(i)) >>> 0
  const views = 1000 + (n % 9000)
  const optins = Math.round(views * (0.15 + (n % 30) / 100))
  const revenue = Math.round(optins * (20 + (n % 80)))
  const result = { views, optins, revenue }
  _perfCache.set(seed, result)
  return result
}

export const useFunnelHelper = (type: FUNNEL_TYPE) => {
  const t = useVueI18n()
  const routePage = (() => {
    switch (type) {
      case FUNNEL_TYPE.FUNNEL:
        return 'funnels-page-v2'
      case FUNNEL_TYPE.STORE:
        return 'stores-funnels-v2'
      case FUNNEL_TYPE.WEBINAR:
        return 'webinars-funnels-v2'
      default:
        return 'websites-funnels-v2'
    }
  })()
  const tableData = ref<Funnel[] | undefined>()
  const folderEntitiesData = ref<FolderEntities[] | undefined>()
  const funnelFoldersData = ref<Funnel[]>([])
  const totalCount = ref(0)
  const limit = 10
  const defaultTab = ref<'list' | 'recent'>('list')
  const page = ref(1)
  const searchText = ref('')
  const loading = ref(true)
  const selectedFolder = ref<Funnel>()
  const parentId = ref<string>()
  const router = useRouter()
  const route = useRoute()
  const store = inject<any>('store')
  const renameFolderDetails = ref<Funnel | undefined>()
  const showCreateFolderModal = ref(false)
  const moveFolderDetails = ref<Funnel | undefined>()
  const showMoveFolderModal = ref(false)
  const uploadTemplateDetails = ref<Funnel | undefined>()
  const showUploadTemplateModal = ref(false)
  const cloneFunnelDetails = ref<Funnel>()
  const showCloneFunnelModal = ref(false)
  const showDeleteModal = ref(false)
  const deleteFunnelFolderDetails = ref<Funnel>()
  const showShareFunnelModal = ref(false)
  const shareFunnelDetails = ref<Funnel>()
  const showTemplateLibraryLink = ref(false)
  const isEditWebinar = ref(false)
  const editFunnelDetails = ref<Funnel>()
  const isCreatingFunnelAI = ref(false)

  // ── Sort state ──────────────────────────────────────────────────────────────
  type SortKey = 'name' | 'dateUpdated' | 'steps' | 'status' | 'views' | 'optins' | 'revenue'
  const sortKey = ref<SortKey>('dateUpdated')
  const sortDir = ref<'asc' | 'desc'>('desc')
  const perfPeriod = ref<7 | 14 | 30 | 90>(30)

  const sortOptions: { label: string; value: SortKey }[] = [
    { label: 'Name', value: 'name' },
    { label: 'Last Updated', value: 'dateUpdated' },
    { label: 'Steps', value: 'steps' },
    { label: 'Status', value: 'status' },
    { label: 'Views', value: 'views' },
    { label: 'Opt-ins', value: 'optins' },
    { label: 'Revenue', value: 'revenue' },
  ]

  const setSortKey = (key: SortKey) => {
    if (sortKey.value === key) {
      sortDir.value = sortDir.value === 'asc' ? 'desc' : 'asc'
    } else {
      sortKey.value = key
      sortDir.value = key === 'name' ? 'asc' : 'desc'
    }
  }

  const menuOptions = (funnel: Funnel): DropdownMixedOption[] => {
    let options = [
      {
        label: t('common.edit'),
        key: 'edit',
        icon: renderIcon(Edit02Icon),
        props: {
          id: `edit-${type}`,
        },
      },
      {
        label: t('common.clone'),
        key: 'clone',
        icon: renderIcon(Copy02Icon),
        props: {
          id: `clone-${type}`,
        },
      },
      {
        label: t('common.moveToFolder'),
        key: 'move_to_folder',
        icon: renderIcon(MoveIcon),
        props: {
          id: 'move-to-folder',
        },
      },
      {
        label: t('common.delete'),
        key: 'delete',
        icon: renderIcon(Trash01Icon),
        props: {
          id: `delete-${type}`,
        },
      },
    ]
    if (store?.state?.user?.user?.type === 'agency') {
      let shareItemIndex = 3
      if (store?.state?.user?.user?.role === 'admin') {
        const uploadTemplateLabel =
          type === FUNNEL_TYPE.FUNNEL
            ? 'uploadFunnelTemplate'
            : type === FUNNEL_TYPE.WEBINAR
            ? 'uploadWebinarTemplate'
            : type === FUNNEL_TYPE.STORE
            ? 'uploadToStoreTemplate'
            : 'uploadWebsiteTemplate'

        options.splice(3, 0, {
          label: t(`common.${uploadTemplateLabel}`),
          key: 'upload_template',
          icon: renderIcon(Upload01Icon),
          props: {
            id: `tl-${type}-upload`,
          },
        })
        shareItemIndex = 4
      }
      options.splice(shareItemIndex, 0, {
        label: t('common.share'),
        key: 'share',
        icon: renderIcon(Share07Icon),
        props: {
          id: `share-${type}`,
        },
      })
    }
    if (defaultTab.value === 'recent') {
      options = options.filter(opt => opt.key !== 'move_to_folder')
    }
    if (funnel?.category === 'folder') {
      options = [
        {
          label: t('common.rename'),
          key: 'rename',
          icon: renderIcon(Edit02Icon),
          props: {
            id: `rename-${type}`,
          },
        },
        {
          label: t('common.delete'),
          key: 'delete',
          icon: renderIcon(Trash01Icon),
          props: {
            id: `delete-${type}`,
          },
        },
      ]
    } else if (isFunnelError(funnel) || funnel.processing) {
      options = options.filter(opt => opt.key === 'delete')
    }
    return options
  }

  const navigateToDetailsPage = (funnel: Funnel) => {
    router.push({
      name:
        type === FUNNEL_TYPE.FUNNEL
          ? 'funnels_detail'
          : type === FUNNEL_TYPE.STORE
          ? 'stores_detail'
          : type === FUNNEL_TYPE.WEBINAR
          ? 'webinars_detail'
          : 'websites_detail',
      params: {
        location_id: route?.params?.location_id,
        funnel_id: funnel._id,
      },
    })
  }

  const tableColumns = computed<TableColumns<Funnel>>(() => {
    const columns = [
      {
        key: 'name',
        title: t('common.name'),
        width: '55%',
        render(row) {
          return h(
            UITextSmMedium,
            {
              class: 'text-gray-900 hover:text-primary-600 cursor-pointer flex',
              onClick: () => {
                if (!row.processing && !isFunnelError(row)) {
                  selectedFolder.value = row
                  if (row?.category === 'folder') {
                    router.push({
                      name: routePage,
                      query: { folder: row._id },
                    })
                    return
                  }
                  navigateToDetailsPage(row)
                }
              },
            },
            {
              default: () => [
                prependNameIcon(row),
                h('div', [
                  h('span', row.name),
                  isFunnelError(row)
                    ? h(AlertTriangleIcon, {
                        class: 'h-5 w-5 ml-2 stroke-red-500 inline-flex',
                      })
                    : null,
                  row.orderFormVersion !== 2 && row.category !== 'folder'
                    ? h(
                        UITag,
                        {
                          class: 'ml-2 px-2 py-0.5',
                          type: 'info',
                          size: 'small',
                        },
                        {
                          default: () => t('common.version1'),
                        }
                      )
                    : null,
                ]),
              ],
            }
          )
        },
      },
      {
        title: t('common.lastUpdated'),
        key: 'dateUpdated',
        render(row) {
          return h(
            UITextSmMedium,
            {},
            {
              default: () =>
                dayjs(row.dateUpdated).format('MMM DD, YYYY hh:mm A'),
            }
          )
        },
      },
      {
        title: '',
        key: '',
        render(row) {
          function renderText(row: Funnel) {
            if (row.category !== 'folder') {
              const stepsLength = row.steps?.length ?? 0
              const singular =
                type === FUNNEL_TYPE.FUNNEL
                  ? t('funnel.step')
                  : t('website.page')
              const plural =
                type === FUNNEL_TYPE.FUNNEL
                  ? t('funnel.steps')
                  : t('website.pages')
              return `${stepsLength} ${stepsLength !== 1 ? plural : singular}`
            } else {
              const entitiesCount = getEntitiesCount(row)
              const singular = t(`common.${type}`)

              const plural = t(`${type}.title`)

              return `${entitiesCount} ${
                entitiesCount !== 1 ? plural : singular
              }`
            }
          }
          return h(
            UITextSmMedium,
            { class: 'text-success-600' },
            {
              default: () => renderText(row),
            }
          )
        },
      },
      {
        title: t('perf.columnTitle'),
        key: 'performance',
        render(row) {
          if (row.category === 'folder') return h('span', {}, '-')
          const perf = _mockPerf(row._id ?? row.name)
          return h(
            'div',
            { class: 'flex items-center gap-3 py-1' },
            [
              h('div', { class: 'flex flex-col items-center min-w-[40px]' }, [
                h('span', { class: 'text-xs font-semibold text-gray-900' }, perf.views.toLocaleString()),
                h('span', { class: 'text-[10px] text-gray-400 uppercase tracking-wide' }, t('perf.views')),
              ]),
              h('div', { class: 'w-px h-6 bg-gray-100' }),
              h('div', { class: 'flex flex-col items-center min-w-[40px]' }, [
                h('span', { class: 'text-xs font-semibold text-gray-900' }, perf.optins.toLocaleString()),
                h('span', { class: 'text-[10px] text-gray-400 uppercase tracking-wide' }, t('perf.optins')),
              ]),
              h('div', { class: 'w-px h-6 bg-gray-100' }),
              h('div', { class: 'flex flex-col items-center min-w-[48px]' }, [
                h('span', { class: 'text-xs font-semibold text-gray-900' }, `$${perf.revenue.toLocaleString()}`),
                h('span', { class: 'text-[10px] text-gray-400 uppercase tracking-wide' }, t('perf.revenue')),
              ]),
            ]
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
              options: menuOptions(row),
              onSelect: (val: string) => dropDownActionChange(val, row),
              id: 'table1-drop',
            },
            {}
          )
        },
      },
    ]

    if (defaultTab.value === 'recent') {
      columns.splice(1, 0, {
        title: t('common.status'),
        key: 'status',
        render(row) {
          return h(
            UITextSmMedium,
            {},
            {
              default: () => {
                return !row.processing
                  ? h(
                      UITag,
                      {
                        class: 'w-fit',
                        type: row.domainId ? 'success' : 'default',
                      },
                      {
                        default: () => [
                          h(
                            UITextXsMedium,
                            { class: 'px-1' },
                            {
                              default: () =>
                                row.domainId
                                  ? t('common.live')
                                  : t('common.draft'),
                            }
                          ),
                        ],
                      }
                    )
                  : '-'
              },
            }
          )
        },
      })
    }

    return columns
  })

  const isFunnelError = (funnel: Funnel) => {
    const dateUpdated = new Date(funnel.dateUpdated)
    const today = new Date()
    const differenceInTime = today.getTime() - dateUpdated.getTime()
    const differenceInDays = differenceInTime / (1000 * 3600 * 24)
    return funnel.processing && differenceInDays >= 2 ? true : false
  }

  const prependNameIcon = (funnel: Funnel) => {
    let icon = null
    if (funnel?.category === 'folder') {
      icon = FolderIcon
    } else if (funnel.processing && !isFunnelError(funnel)) {
      icon = Loading02Icon
    }

    return icon
      ? h(
          'div',
          { class: 'flex align-center items-center' },
          h(icon, {
            class: ['w-5 h-5 mr-2', funnel.processing ? 'animate-spin' : ''],
          })
        )
      : null
  }

  const onUpdateText = (text: string) => {
    searchText.value = text
  }

  const resetPage = () => {
    page.value = 1
  }

  const clearSearch = () => {
    searchText.value = ''
  }

  const dropDownActionChange = (option: string, row: Funnel) => {
    if (option === 'rename') {
      renameFolderDetails.value = row
      showCreateFolderModal.value = true
    } else if (option === 'edit') {
      editFunnelDetails.value = row
      if (row.type === FUNNEL_TYPE.WEBINAR) {
        isEditWebinar.value = true
        return
      }
      navigateToDetailsPage(row as Funnel)
    } else if (option === 'move_to_folder') {
      moveFolderDetails.value = row
      showMoveFolderModal.value = true
    } else if (option === 'upload_template') {
      uploadTemplateDetails.value = row
      showUploadTemplateModal.value = true
    } else if (option === 'clone') {
      cloneFunnelDetails.value = row
      showCloneFunnelModal.value = true
    } else if (option === 'delete') {
      deleteFunnelFolderDetails.value = row
      showDeleteModal.value = true
    } else if (option === 'share') {
      shareFunnelDetails.value = row
      showShareFunnelModal.value = true
    }
  }

  const getEntitiesCount = (row: Funnel) => {
    const folder = folderEntitiesData.value?.find(fol => fol._id === row._id)
    return folder?.entities ?? 0
  }

  const onPageChange = (change: number) => {
    page.value = change
    fetchData()
  }

  const fetchFoldersWithEntitiesData = async () => {
    try {
      const { data } = await FunnelServices.getAllFoldersAndEntities({
        locationId: route?.params?.location_id,
        type,
      })
      folderEntitiesData.value = data ?? []
    } catch (err) {
      console.error(err)
    }
  }

  const fetchFunnelFolders = async () => {
    try {
      const { data } = await FunnelServices.fetchFolders({
        locationId: route?.params?.location_id,
        type: type === FUNNEL_TYPE.STORE ? FUNNEL_TYPE.WEBSITE : type,
      })
      funnelFoldersData.value = data
      if (route?.query?.folder) {
        selectedFolder.value = funnelFoldersData.value.find(
          fol => fol._id === route?.query?.folder
        )
      }
    } catch (err) {
      console.error('error while fetching funnel folders --> ', err)
    }
  }

  const fetchTemplateLibrarySettings = async () => {
    if (store?.state?.user?.user?.type === 'agency') {
      showTemplateLibraryLink.value = true
      return
    }
    try {
      const { data } = await TemplateService.getTemplateSettings(
        store?.state?.company?.company?.id
      )
      showTemplateLibraryLink.value = data.accessEnabled
    } catch (err) {
      console.error(err.message)
    }
  }

  const fetchFunnel = async () => {
    try {
      const { data } = await FunnelServices.fetchFunnels({
        locationId: route?.params?.location_id,
        type,
        category: defaultTab.value === 'list' ? 'all' : undefined,
        name: searchText.value || undefined,
        offset: (page.value - 1) * limit,
        parentId: parentId.value,
        limit,
      })
      if (data.funnels.length === 0 && page.value > 1) {
        onPageChange(page.value - 1)
        return
      }
      tableData.value = data?.funnels ?? []
      totalCount.value = data?.count ?? 0
    } catch (err) {
      console.error('error while fetching funnels --> ', err)
    }
  }

  const fetchData = async () => {
    loading.value = true
    try {
      if (defaultTab.value === 'list') {
        await Promise.all([
          fetchFoldersWithEntitiesData(),
          fetchFunnelFolders(),
          fetchFunnel(),
        ])
      } else {
        await fetchFunnel()
      }
    } catch (err) {
      console.error(err)
    } finally {
      loading.value = false
    }
  }

  const navigateToFolder = (folderId: string) => {
    router.push({
      name: routePage,
      query: { folder: folderId },
    })
  }

  const onTabSwitch = async (view: 'recent' | 'list') => {
    router.push({
      name: routePage,
      query: view == 'list' ? { list: true } : { recent: true },
    })
  }

  const emptyStateTitle = computed(() => {
    if (!searchText.value.length && !tableData.value?.length)
      return t(`${type}.emptyStateNoSearchTitle`)

    return `${
      defaultTab.value === 'list'
        ? t('common.emptyStateListTitle')
        : t(`${type}.emptyStateRecentTitle`)
    }`
  })

  const onClickHome = () => {
    if (searchText.value) {
      searchText.value = ''
    }
    selectedFolder.value = undefined
    router.push({
      name: routePage,
      query: { list: true },
    })
  }

  const redirectToFunnelAIBuilder = async () => {
    isCreatingFunnelAI.value = true
    try {
      const locationId = route?.params?.location_id
      const { data: funnelData } = await FunnelServices.createFunnel({
        locationId,
        type: type === FUNNEL_TYPE.STORE ? FUNNEL_TYPE.WEBSITE : type,
        name:
          type === FUNNEL_TYPE.STORE || type === FUNNEL_TYPE.WEBSITE
            ? 'AI Generated Website'
            : 'AI Generated Funnel',
        parentId: parentId.value,
        sourceType: 'ai',
      })

      const stepId = uuidv4()
      const {
        data: { page },
      } = await FunnelServices.createStepAndPage({
        funnelId: funnelData.id,
        step: {
          id: stepId,
          name: 'Untitled Page',
          pages: [],
          split: false,
          type: 'optin_funnel_page',
          url: '',
          control_traffic: 100,
        } as any,
      })

      setTimeout(() => {
        isCreatingFunnelAI.value = false
        const query = getSourceQueryFromPath(route?.path || '')
        router.push({
          name: 'page-builder-edit',
          params: {
            location_id: locationId,
            page_id: page._id,
          },
          query,
        })
      }, 3000)
    } catch (error) {
      isCreatingFunnelAI.value = false
      console.error('Error redirecting to funnel AI builder', error)
    }
  }

  const emptyStateDescription = computed(() => {
    if (!searchText.value.length)
      return defaultTab.value === 'list'
        ? t(`${type}.emptyStateListDescription`)
        : t(`${type}.emptyStateRecentDescription`)

    return `${t('common.yourSearch')} “${searchText.value}” ${t(
      'common.searchNotFoundDescription'
    )}  ${
      currentTab.value.toLowerCase() === 'funnel'
        ? t(`${type}.title`)
        : t('common.items')
    }. ${t('common.tryAgain')}.`
  })

  const totalPages = computed(() => Math.ceil(totalCount.value / limit))

  const currentTab = computed(() =>
    defaultTab.value === 'list' ? 'Folder' : 'Funnel'
  )

  watch(
    searchText,
    debounce(async () => {
      page.value = 1
      await fetchData()
    }, 700)
  )

  watch(
    [
      showCreateFolderModal,
      showMoveFolderModal,
      showCloneFunnelModal,
      showDeleteModal,
      showShareFunnelModal,
    ],
    ([createFolderVal, moveFolderVal]) => {
      if (!createFolderVal) {
        renameFolderDetails.value = undefined
      }
      if (!moveFolderVal) {
        moveFolderDetails.value = undefined
      }
      if (!showCloneFunnelModal.value) {
        cloneFunnelDetails.value = undefined
      }
      if (!showDeleteModal.value) {
        deleteFunnelFolderDetails.value = undefined
      }
      if (!showShareFunnelModal.value) {
        shareFunnelDetails.value = undefined
      }
    }
  )

  return {
    table: {
      tableColumns,
      tableData,
    },
    sort: {
      sortKey,
      sortDir,
      sortOptions,
      setSortKey,
      perfPeriod,
    },
    pagination: {
      totalPages,
      resetPage,
      clearSearch,
      onPageChange,
      page,
      loading,
    },
    search: {
      onUpdateText,
      searchText,
    },
    tabs: {
      currentTab,
      defaultTab,
      parentId,
      selectedFolder,
      onTabSwitch,
    },
    emptyState: {
      title: emptyStateTitle,
      description: emptyStateDescription,
      onClickHome,
    },
    folder: {
      renameFolderDetails,
      moveFolderDetails,
      showCreateFolderModal,
      showMoveFolderModal,
      funnelFoldersData,
      navigateToFolder,
    },
    delete: {
      showDeleteModal,
      deleteFunnelFolderDetails,
    },
    clone: {
      showCloneFunnelModal,
      cloneFunnelDetails,
    },
    share: {
      shareFunnelDetails,
      showShareFunnelModal,
    },
    templateLibrary: {
      showTemplateLibraryLink,
      fetchTemplateLibrarySettings,
      uploadTemplateDetails,
      showUploadTemplateModal,
    },
    fetchData,
    navigateToDetailsPage,
    funnelAI: {
      isCreatingFunnelAI,
      redirectToFunnelAIBuilder,
    },
    webinar: {
      isEditWebinar,
      editFunnelDetails,
    },
  }
}
