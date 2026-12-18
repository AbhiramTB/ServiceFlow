export const DAISY_THEMES = [
  'light',
  'dark',
  'cupcake',
  'bumblebee',
  'emerald',
  'corporate',
  'synthwave',
  'retro',
  'cyberpunk',
  'valentine',
  'halloween',
  'garden',
  'forest',
  'aqua',
  'lofi',
  'pastel',
  'fantasy',
  'wireframe',
  'black',
  'luxury',
  'dracula',
  'cmyk',
  'autumn',
  'business',
  'acid',
  'lemonade',
  'night',
  'coffee',
  'winter',
  'dim',
  'nord',
  'sunset',
  'caramellatte',
  'abyss',
  'silk',
] as const

export type DaisyTheme = (typeof DAISY_THEMES)[number]

export const DEFAULT_THEME: DaisyTheme = 'light'
export const THEME_STORAGE_KEY = 'srms-theme'

export function isDaisyTheme(value: string | null): value is DaisyTheme {
  return value !== null && (DAISY_THEMES as readonly string[]).includes(value)
}

export function getStoredTheme(): DaisyTheme {
  if (typeof window === 'undefined') return DEFAULT_THEME

  try {
    const saved = window.localStorage.getItem(THEME_STORAGE_KEY)
    return isDaisyTheme(saved) ? saved : DEFAULT_THEME
  } catch {
    return DEFAULT_THEME
  }
}

export function applyTheme(theme: DaisyTheme): void {
  if (typeof document === 'undefined') return

  document.documentElement.setAttribute('data-theme', theme)

  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme)
  } catch {
    // Ignore storage errors in restricted browsing contexts.
  }
}

export function initTheme(): DaisyTheme {
  const theme = getStoredTheme()
  if (typeof document !== 'undefined') {
    document.documentElement.setAttribute('data-theme', theme)
  }
  return theme
}
