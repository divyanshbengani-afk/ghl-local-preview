import {
  DomainRecordResponseInterface,
  DomainService,
} from '@/service/DomainService'
import { RecordTableInterface, TEMPLATE_LOOKUP } from '@/types'
import { onMounted, reactive, ref } from 'vue'

import { AxiosResponse } from 'axios'
import { getSubdomain } from 'tldts'

type ConflictRecordTypes = RecordTableInterface & { id: string }

export const useRecordConflicts = (props: {
  domainId: string
  domain: string
  subDomainValue: string
  template: TEMPLATE_LOOKUP
  recordTableData: RecordTableInterface[]
}) => {
  const isLoading = ref(false)
  const showConflictWarning = ref(false)
  const addOrDeleteRecordList = reactive<{
    addList: RecordTableInterface[]
    deleteList: ConflictRecordTypes[]
  }>({ addList: [], deleteList: [] })

  const fetchConflictingRecords = async () => {
    try {
      isLoading.value = true

      const conflictRecordPromises: Promise<
        AxiosResponse<DomainRecordResponseInterface, any>
      >[] = []
      for (const data of props.recordTableData) {
        const searchType = ['CNAME', 'A', 'AAAA'].includes(data.record)
          ? 'A,AAAA,CNAME,TXT,MX'
          : data.record
        conflictRecordPromises.push(
          DomainService.fetchRecords(props.domainId, {
            name:
              data.host === '@' ? props.domain : `${data.host}.${props.domain}`,
            type: searchType,
            limit: 20,
            page: 1,
          })
        )
      }

      const conflictRecordResponses = await Promise.all(conflictRecordPromises)
      const conflictRecords = conflictRecordResponses.reduce(
        (acc: ConflictRecordTypes[], response) => {
          const data = response?.data?.data ?? []
          const records: ConflictRecordTypes[] = data.map(record => ({
            id: record.id,
            record: record.type,
            host:
              record.name === props.domain ? '@' : getSubdomain(record.name),
            value: record.content,
          }))
          return acc.concat(records)
        },
        []
      )

      addOrDeleteRecordList.deleteList =
        conflictRecords?.filter(
          record =>
            !props.recordTableData.find(
              recordTable =>
                recordTable.record === record.record &&
                recordTable.host === record.host &&
                recordTable.value === record.value
            )
        ) ?? []

      addOrDeleteRecordList.addList =
        props.recordTableData?.filter(
          record =>
            !conflictRecords.find(
              conflictRecord =>
                record.record === conflictRecord.record &&
                record.host === conflictRecord.host &&
                record.value === conflictRecord.value
            )
        ) ?? []

      showConflictWarning.value = addOrDeleteRecordList.deleteList.length > 0
      isLoading.value = false
    } catch (e) {
      console.error(e)
    } finally {
      isLoading.value = false
    }
  }

  const addOrDeleteDNSRecords = async () => {
    const { cnameRecord, OtherDeleteRecords } =
      addOrDeleteRecordList.deleteList.reduce(
        (acc, cur) => {
          if (cur.record === 'CNAME') {
            acc.cnameRecord = cur
          } else {
            acc.OtherDeleteRecords.push(cur)
          }
          return acc
        },
        {
          cnameRecord: null as ConflictRecordTypes,
          OtherDeleteRecords: [] as ConflictRecordTypes[],
        }
      )

    const deleteRecordPromises = OtherDeleteRecords.map(record =>
      DomainService.deleteRecord(props.domainId, record.id)
    )

    const addOrReplaceRecordPromises = addOrDeleteRecordList.addList.map(
      record => {
        if (record.record === 'CNAME' && cnameRecord) {
          return DomainService.replaceRecord(props.domainId, cnameRecord.id, {
            name: cnameRecord.host === '@' ? props.domain : cnameRecord.host,
            type: record.record as any,
            content: record.value,
            ttl: 1,
          })
        } else {
          return DomainService.createRecord(props.domainId, {
            name:
              record.host === '@'
                ? props.domain
                : `${record.host}.${props.domain}`,
            type: record.record as any,
            content: record.value,
            priority: record.record === 'MX' ? 10 : undefined,
            ttl: 1,
          })
        }
      }
    )

    await Promise.all(deleteRecordPromises)
    await Promise.all(addOrReplaceRecordPromises)

    showConflictWarning.value = false
  }

  onMounted(async () => {
    await fetchConflictingRecords()
  })

  return {
    addOrDeleteRecordList,
    isLoading,
    addOrDeleteDNSRecords,
    showConflictWarning,
    fetchConflictingRecords,
  }
}
