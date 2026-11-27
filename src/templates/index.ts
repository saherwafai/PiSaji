import type { Template } from '../types'

// Map old `-dark` IDs to new theme-neutral IDs (backward compat for JSON files)
const ALIASES: Record<string, string> = {
  'single-dark': 'single',
  'columns-dark': 'columns',
  'rows-dark': 'rows',
}

export const TEMPLATES: Template[] = [
  {
    id: 'single',
    name: 'Single Language',
    description: 'Full screen, one language, large text',
    layout: 'single',
    maxLanguages: 1,
    background: { type: 'color', value: '#0a0a0f' },
    textColor: '#f0f0f8',
    languageStyles: {
      en:  { fontSize: '3xl', weight: 'normal' },
      ar:  { fontSize: '3xl', weight: 'normal' },
      cop: { fontSize: '2xl', weight: 'normal' },
      fr:  { fontSize: '3xl', weight: 'normal' },
    },
    showSlideType: true,
    showVerseNumber: true,
  },
  {
    id: 'columns',
    name: 'Columns',
    description: 'Side-by-side languages (Arabic always rightmost)',
    layout: 'columns-2',
    maxLanguages: 4,
    background: { type: 'color', value: '#0a0a0f' },
    textColor: '#f0f0f8',
    languageStyles: {
      en:  { fontSize: '2xl', weight: 'normal' },
      ar:  { fontSize: '2xl', weight: 'normal' },
      cop: { fontSize: 'xl',  weight: 'normal' },
      fr:  { fontSize: '2xl', weight: 'normal' },
    },
    showSlideType: true,
    showVerseNumber: true,
  },
  {
    id: 'rows',
    name: 'Rows',
    description: 'Languages stacked horizontally (Arabic at bottom)',
    layout: 'rows-2',
    maxLanguages: 4,
    linesPerRow: 2,
    background: { type: 'color', value: '#0a0a0f' },
    textColor: '#f0f0f8',
    languageStyles: {
      en:  { fontSize: 'xl',  weight: 'normal' },
      ar:  { fontSize: 'xl',  weight: 'normal' },
      cop: { fontSize: 'lg',  weight: 'normal' },
      fr:  { fontSize: 'xl',  weight: 'normal' },
    },
    showSlideType: true,
    showVerseNumber: true,
  },
]

export const getTemplate = (id: string): Template =>
  TEMPLATES.find(t => t.id === (ALIASES[id] ?? id)) ?? TEMPLATES[1]

// Derive a default template from content type when no defaultTemplateId is set
export function defaultTemplateForType(type: string): string {
  switch (type) {
    case 'hymn':    return 'rows'
    case 'prayer':  return 'single'
    default:        return 'columns'
  }
}
