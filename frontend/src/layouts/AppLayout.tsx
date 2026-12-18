import type { ReactNode } from 'react'
import { Toaster } from 'react-hot-toast'

type AppLayoutProps = {
  children: ReactNode
}

export function AppLayout({ children }: AppLayoutProps) {
  return (
    <main className="min-h-screen bg-base-200">
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: 'var(--color-base-100)',
            color: 'var(--color-base-content)',
            border: '1px solid var(--color-base-300)',
          },
        }}
      />
      {children}
    </main>
  )
}
