import { DashboardShell } from '../components'
import { getAuthSession } from '../utils'

export function AdminDashboardPage() {
  const session = getAuthSession()

  return (
    <DashboardShell
      title="Admin Dashboard"
      description={`Welcome back, ${session?.user.name ?? 'Admin'}. Manage service requests and team assignments here.`}
      logoutRedirectTo="/admin/login"
    >
      <div className="card border border-base-300 bg-base-100 shadow-sm">
        <div className="card-body">
          <h2 className="card-title text-base-content">Workspace Overview</h2>
          <p className="text-sm text-base-content/65">
            Signed in as {session?.user.email} ({session?.user.role}).
          </p>
        </div>
      </div>
    </DashboardShell>
  )
}
