import type { ReactNode } from 'react'

type AppLayoutProps = {
  children: ReactNode
}

export function AppLayout({ children }: AppLayoutProps) {
  return <main className="mx-auto min-h-screen max-w-7xl p-6">{children}</main>
}
