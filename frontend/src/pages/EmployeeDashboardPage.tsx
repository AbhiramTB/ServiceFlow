import { useEffect, useState } from 'react'
import toast from 'react-hot-toast'
import { Link } from 'react-router-dom'
import { DashboardShell, ServiceRequestStatsGrid } from '../components'
import { getApiErrorMessage, serviceRequestService } from '../services'
import { getAuthSession, type ServiceRequestStats } from '../utils'

const EMPTY_STATS: ServiceRequestStats = {
  total: 0,
  pending: 0,
  inProgress: 0,
  completed: 0,
}

export function EmployeeDashboardPage() {
  const session = getAuthSession()
  const [stats, setStats] = useState<ServiceRequestStats>(EMPTY_STATS)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    serviceRequestService
      .getStats()
      .then((res) => {
        if (active) setStats(res)
      })
      .catch((err) => {
        if (active) {
          toast.error(getApiErrorMessage(err, 'Failed to load dashboard stats'))
        }
      })
      .finally(() => {
        if (active) setLoading(false)
      })

    return () => {
      active = false
    }
  }, [])

  return (
    <DashboardShell
      title="Employee Dashboard"
      description={`Welcome back, ${session?.user.name ?? 'Employee'}. Overview of service requests assigned to you.`}
      logoutRedirectTo="/login"
    >
      <div className="space-y-6">
        <ServiceRequestStatsGrid stats={stats} loading={loading} />

        <div className="card border border-base-300 bg-base-100 shadow-sm">
          <div className="card-body flex-row flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="card-title text-base-content">My Assigned Services</h2>
              <p className="text-sm text-base-content/65">
                View and filter the service requests assigned to your account.
              </p>
            </div>
            <Link className="btn btn-primary btn-sm" to="/my-services">
              Show My Services
            </Link>
          </div>
        </div>
      </div>
    </DashboardShell>
  )
}
