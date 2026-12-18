import { useEffect, useState } from 'react'
import {
  applyTheme,
  DAISY_THEMES,
  getStoredTheme,
  type DaisyTheme,
} from '../utils'

export type ThemeSwitcherProps = {
  themes?: readonly DaisyTheme[]
  className?: string
}

export function ThemeSwitcher({
  themes = DAISY_THEMES,
  className = '',
}: ThemeSwitcherProps) {
  const [selectedTheme, setSelectedTheme] = useState<DaisyTheme>(() =>
    getStoredTheme(),
  )

  useEffect(() => {
    applyTheme(selectedTheme)
  }, [selectedTheme])

  const handleSelectTheme = (theme: DaisyTheme) => {
    setSelectedTheme(theme)
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur()
    }
  }

  return (
    <div className={`dropdown dropdown-end ${className}`.trim()}>
      <div
        tabIndex={0}
        role="button"
        className="btn btn-ghost btn-sm gap-1.5"
        aria-label="Select theme"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="h-4 w-4"
          aria-hidden="true"
        >
          <circle cx="13.5" cy="6.5" r=".5" fill="currentColor" />
          <circle cx="17.5" cy="10.5" r=".5" fill="currentColor" />
          <circle cx="8.5" cy="7.5" r=".5" fill="currentColor" />
          <circle cx="6.5" cy="12.5" r=".5" fill="currentColor" />
          <path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z" />
        </svg>
        <span className="capitalize">{selectedTheme}</span>
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 20 20"
          fill="currentColor"
          className="h-4 w-4 opacity-60"
          aria-hidden="true"
        >
          <path
            fillRule="evenodd"
            d="M5.23 7.21a.75.75 0 0 1 1.06.02L10 11.168l3.71-3.938a.75.75 0 1 1 1.08 1.04l-4.25 4.5a.75.75 0 0 1-1.08 0l-4.25-4.5a.75.75 0 0 1 .02-1.06Z"
            clipRule="evenodd"
          />
        </svg>
      </div>

      <ul
        tabIndex={0}
        className="dropdown-content menu rounded-box z-50 mt-2 max-h-80 w-56 flex-nowrap overflow-y-auto border border-base-300/70 bg-base-100 p-2 shadow-lg"
        aria-label="Available themes"
      >
        {themes.map((theme) => {
          const isSelected = selectedTheme === theme
          return (
            <li key={theme}>
              <label
                className={`flex cursor-pointer items-center justify-between gap-2 rounded-field px-2.5 py-2 ${
                  isSelected ? 'menu-active' : ''
                }`.trim()}
              >
                <span className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="theme-dropdown"
                    className="theme-controller sr-only"
                    aria-label={theme}
                    value={theme}
                    checked={isSelected}
                    onChange={() => handleSelectTheme(theme)}
                  />
                  <span
                    data-theme={theme}
                    className="flex shrink-0 items-center gap-0.5 rounded-field border border-base-content/15 bg-base-100 p-1"
                    aria-hidden="true"
                  >
                    <span className="h-2 w-1.5 rounded-xs bg-primary" />
                    <span className="h-2 w-1.5 rounded-xs bg-secondary" />
                    <span className="h-2 w-1.5 rounded-xs bg-accent" />
                    <span className="h-2 w-1.5 rounded-xs bg-neutral" />
                  </span>
                  <span className="text-sm capitalize">{theme}</span>
                </span>

                {isSelected && (
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                    className="h-4 w-4 shrink-0"
                    aria-hidden="true"
                  >
                    <path
                      fillRule="evenodd"
                      d="M16.704 4.153a.75.75 0 0 1 .143 1.052l-8 10.5a.75.75 0 0 1-1.127.075l-4.5-4.5a.75.75 0 0 1 1.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 0 1 1.05-.143Z"
                      clipRule="evenodd"
                    />
                  </svg>
                )}
              </label>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
