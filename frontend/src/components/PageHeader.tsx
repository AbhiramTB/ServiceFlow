type PageHeaderProps = {
  title: string
  description?: string
}

export function PageHeader({ title, description }: PageHeaderProps) {
  return (
    <header>
      <h1 className="text-3xl font-bold text-base-content">{title}</h1>
      {description && (
        <p className="mt-2 text-base-content/70">{description}</p>
      )}
    </header>
  )
}
