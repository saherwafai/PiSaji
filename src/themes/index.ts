import type { Theme } from '../types'

export const THEMES: Theme[] = [
  {
    id: 'dark',
    name: 'Dark',
    background: { type: 'color', value: '#0a0a0f' },
    textColor: '#f0f0f8',
  },
  {
    id: 'light',
    name: 'Light',
    background: { type: 'color', value: '#fafafa' },
    textColor: '#111118',
  },
]

export const DEFAULT_THEME_ID = 'dark'

export const getTheme = (id: string): Theme =>
  THEMES.find(t => t.id === id) ?? THEMES[0]
