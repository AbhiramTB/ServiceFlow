import { PageHeader } from '../components'

export function HomePage() {
  return (
    <section className="rounded-box bg-base-100 p-8 shadow-sm">
      <PageHeader
        title="Service Request Management"
        description="Frontend setup is ready."
      />
    </section>
  )
}
