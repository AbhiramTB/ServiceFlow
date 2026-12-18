import type { ServiceRequestStats } from '../utils'

export type ServiceRequestStatsGridProps = {
  stats: ServiceRequestStats
  loading?: boolean
}

const STAT_CARDS: Array<{
  key: keyof ServiceRequestStats
  label: string
  hint: string
  valueClass: string
  badgeClass: string
}> = [
  {
    key: 'total',
    label: 'Total Services',
    hint: 'All assigned requests',
    valueClass: 'text-base-content',
    badgeClass: 'badge-neutral',
  },
  {
    key: 'pending',
    label: 'Pending',
    hint: 'Waiting to start',
    valueClass: 'text-warning',
    badgeClass: 'badge-warning',
  },
  {
    key: 'inProgress',
    label: 'In Progress',
    hint: 'Currently active',
    valueClass: 'text-info',
    badgeClass: 'badge-info',
  },
  {
    key: 'completed',
    label: 'Completed',
    hint: 'Finished requests',
    valueClass: 'text-success',
    badgeClass: 'badge-success',
  },
]

export function ServiceRequestStatsGrid({
  stats,
  loading = false,
}: ServiceRequestStatsGridProps) {
  if (loading) {
    return (
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="card border border-base-300 bg-base-100 shadow-sm"
          >
            <div className="card-body gap-3">
              <div className="skeleton h-4 w-24" />
              <div className="skeleton h-8 w-16" />
              <div className="skeleton h-3 w-32" />
            </div>
          </div>
        ))}
      </div>
    )
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {STAT_CARDS.map((card) => (
        <div
          key={card.key}
          className="card border border-base-300 bg-base-100 shadow-sm"
        >
          <div className="card-body gap-2">
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-medium text-base-content/70">
                {card.label}
              </span>
              <span className={`badge badge-soft badge-xs ${card.badgeClass}`} />
            </div>
            <p className={`text-3xl font-bold ${card.valueClass}`}>
              {stats[card.key]}
            </p>
            <p className="text-xs text-base-content/60">{card.hint}</p>
          </div>
        </div>
      ))}
    </div>
  )
}
