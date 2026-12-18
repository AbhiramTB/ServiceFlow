import { Link } from 'react-router-dom'
import { DashboardShell, ServiceRequestBrowser } from '../components'

export function ServiceRequestsPage() {
  return (
    <DashboardShell
      title="All Service Requests"
      description="Filter, search, and browse all assigned service requests."
      logoutRedirectTo="/admin/login"
    >
      <ServiceRequestBrowser
        perspective="admin"
        action={
          <Link className="btn btn-primary btn-sm" to="/admin/service-requests/new">
            Create Service Request
          </Link>
        }
      />
    </DashboardShell>
  )
}
