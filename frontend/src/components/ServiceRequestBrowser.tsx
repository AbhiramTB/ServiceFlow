import { useEffect, useState, type ReactNode } from 'react'
import toast from 'react-hot-toast'
import { getApiErrorMessage, serviceRequestService } from '../services'
import {
  SERVICE_REQUEST_STATUS_META,
  SERVICE_REQUEST_STATUSES,
  type PaginatedServiceRequests,
  type ServiceRequestStatus,
} from '../utils'
import { ServiceRequestList } from './ServiceRequestList'

const EMPTY_DATA: PaginatedServiceRequests = {
  items: [],
  pagination: { page: 1, limit: 6, total: 0, totalPages: 1 },
}

export type ServiceRequestBrowserProps = {
  perspective?: 'admin' | 'employee'
  canUpdateStatus?: boolean
  action?: ReactNode
}

export function ServiceRequestBrowser({
  perspective = 'admin',
  canUpdateStatus = true,
  action,
}: ServiceRequestBrowserProps) {
  const [status, setStatus] = useState<ServiceRequestStatus | ''>('')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [refreshTick, setRefreshTick] = useState(0)
  const [updatingId, setUpdatingId] = useState<string | null>(null)
  const [data, setData] = useState<PaginatedServiceRequests>(EMPTY_DATA)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    const timer = window.setTimeout(() => {
      setLoading(true)
      serviceRequestService
        .list({ status, search, page, limit: 6 })
        .then((res) => {
          if (active) setData(res)
        })
        .catch((err) => {
          if (active) {
            toast.error(getApiErrorMessage(err, 'Failed to load service requests'))
          }
        })
        .finally(() => {
          if (active) setLoading(false)
        })
    }, search ? 250 : 0)

    return () => {
      active = false
      window.clearTimeout(timer)
    }
  }, [page, refreshTick, search, status])

  const handleStatusChange = async (
    id: string,
    nextStatus: ServiceRequestStatus,
  ) => {
    setUpdatingId(id)
    try {
      const updated = await serviceRequestService.updateStatus(id, nextStatus)
      toast.success(`Status updated to ${SERVICE_REQUEST_STATUS_META[nextStatus].label}`)
      if (status && nextStatus !== status) {
        setRefreshTick((prev) => prev + 1)
      } else {
        setData((prev) => ({
          ...prev,
          items: prev.items.map((item) => (item.id === id ? updated : item)),
        }))
      }
    } catch (err) {
      toast.error(getApiErrorMessage(err, 'Failed to update status'))
    } finally {
      setUpdatingId(null)
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="search"
            placeholder="Search title or description..."
            className="input input-sm w-60"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value)
              setPage(1)
            }}
          />

          <select
            aria-label="Filter by status"
            className="select select-sm w-44"
            value={status}
            onChange={(e) => {
              setStatus(e.target.value as ServiceRequestStatus | '')
              setPage(1)
            }}
          >
            <option value="">All statuses</option>
            {SERVICE_REQUEST_STATUSES.map((item) => (
              <option key={item} value={item}>
                {SERVICE_REQUEST_STATUS_META[item].label}
              </option>
            ))}
          </select>
        </div>

        {action}
      </div>

      <ServiceRequestList
        items={data.items}
        pagination={data.pagination}
        loading={loading}
        perspective={perspective}
        updatingId={updatingId}
        onStatusChange={canUpdateStatus ? handleStatusChange : undefined}
        onPageChange={setPage}
      />
    </div>
  )
}
