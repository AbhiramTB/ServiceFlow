import {
  SERVICE_REQUEST_STATUS_META,
  SERVICE_REQUEST_STATUSES,
  type ServiceRequest,
  type ServiceRequestPagination,
  type ServiceRequestStatus,
} from '../utils'

export type ServiceRequestListProps = {
  items: ServiceRequest[]
  pagination: ServiceRequestPagination
  loading?: boolean
  perspective?: 'admin' | 'employee'
  updatingId?: string | null
  onStatusChange?: (id: string, status: ServiceRequestStatus) => void
  onPageChange: (page: number) => void
}

function ServiceRequestSkeleton() {
  return (
    <div className="grid gap-4 md:grid-cols-2">
      {Array.from({ length: 4 }).map((_, index) => (
        <div
          key={index}
          className="card border border-base-300 bg-base-100 shadow-sm"
        >
          <div className="card-body gap-3">
            <div className="flex items-center justify-between gap-2">
              <div className="skeleton h-5 w-44" />
              <div className="skeleton h-6 w-24 rounded-full" />
            </div>
            <div className="skeleton h-4 w-full" />
            <div className="skeleton h-4 w-3/4" />
            <div className="mt-2 flex items-center justify-between border-t border-base-300/60 pt-3">
              <div className="skeleton h-4 w-36" />
              <div className="skeleton h-4 w-20" />
            </div>
          </div>
        </div>
      ))}
    </div>
  )
}

export function ServiceRequestList({
  items,
  pagination,
  loading = false,
  perspective = 'admin',
  updatingId = null,
  onStatusChange,
  onPageChange,
}: ServiceRequestListProps) {
  if (loading) {
    return <ServiceRequestSkeleton />
  }

  if (items.length === 0) {
    return (
      <div className="card border border-base-300 bg-base-100 shadow-sm">
        <div className="card-body items-center py-12 text-center">
          <p className="text-base font-medium text-base-content">
            No service requests found
          </p>
          <p className="text-sm text-base-content/60">
            {perspective === 'employee'
              ? 'No assigned service requests match your current filter.'
              : 'Try changing your filter or create a new service request.'}
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-5">
      <div className="grid gap-4 md:grid-cols-2">
        {items.map((item) => {
          const meta = SERVICE_REQUEST_STATUS_META[item.status]
          const relatedUser =
            perspective === 'employee'
              ? item.createdByUser
              : item.assignedToUser
          const fallbackId =
            perspective === 'employee' ? item.createdBy : item.assignedTo
          const isUpdating = updatingId === item.id

          return (
            <article
              key={item.id}
              className="card border border-base-300 bg-base-100 shadow-sm"
            >
              <div className="card-body gap-3">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="card-title text-base font-semibold text-base-content">
                    {item.title}
                  </h3>
                  <span className={`badge badge-soft shrink-0 ${meta.badgeClass}`}>
                    {meta.label}
                  </span>
                </div>

                <p className="text-sm text-base-content/70">
                  {item.description}
                </p>

                {onStatusChange && (
                  <div className="flex items-center justify-between gap-2 pt-1">
                    <label
                      htmlFor={`status-${item.id}`}
                      className="text-xs font-medium text-base-content/70"
                    >
                      Update status
                    </label>
                    <div className="flex items-center gap-2">
                      {isUpdating && (
                        <span className="loading loading-spinner loading-xs" />
                      )}
                      <select
                        id={`status-${item.id}`}
                        aria-label={`Update status for ${item.title}`}
                        className="select select-xs w-36"
                        value={item.status}
                        disabled={isUpdating}
                        onChange={(e) =>
                          onStatusChange(
                            item.id,
                            e.target.value as ServiceRequestStatus,
                          )
                        }
                      >
                        {SERVICE_REQUEST_STATUSES.map((statusOption) => (
                          <option key={statusOption} value={statusOption}>
                            {SERVICE_REQUEST_STATUS_META[statusOption].label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                )}

                <div className="mt-auto flex flex-wrap items-center justify-between gap-2 border-t border-base-300/60 pt-3 text-xs text-base-content/60">
                  <span>
                    {perspective === 'employee' ? 'Assigned by:' : 'Assigned to:'}{' '}
                    <strong className="font-medium text-base-content">
                      {relatedUser
                        ? `${relatedUser.name} (${relatedUser.email})`
                        : fallbackId}
                    </strong>
                  </span>
                  <span>{new Date(item.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
            </article>
          )
        })}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <span className="text-sm text-base-content/65">
          Showing {items.length} of {pagination.total} request
          {pagination.total === 1 ? '' : 's'}
        </span>

        <div className="join">
          <button
            type="button"
            className="btn btn-sm join-item"
            disabled={pagination.page <= 1}
            onClick={() => onPageChange(pagination.page - 1)}
          >
            Previous
          </button>
          <span className="btn btn-sm join-item btn-ghost pointer-events-none">
            Page {pagination.page} of {pagination.totalPages}
          </span>
          <button
            type="button"
            className="btn btn-sm join-item"
            disabled={pagination.page >= pagination.totalPages}
            onClick={() => onPageChange(pagination.page + 1)}
          >
            Next
          </button>
        </div>
      </div>
    </div>
  )
}
