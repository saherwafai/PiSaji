import languagesData from '../config/languages.json'

export type Language = string

export const LANGUAGES: Language[] = languagesData.map(l => l.code)

export const LANGUAGE_LABELS: Record<string, string> =
  Object.fromEntries(languagesData.map(l => [l.code, l.label]))

export const LANGUAGE_DIR: Record<string, 'ltr' | 'rtl'> =
  Object.fromEntries(languagesData.map(l => [l.code, l.dir as 'ltr' | 'rtl']))

// Languages that sort to the end in column/row layouts (e.g. Arabic goes last)
export const LANGUAGE_SORT_LAST: Set<string> =
  new Set(languagesData.filter(l => l.sortLast).map(l => l.code))

export type SlideType = 'verse' | 'chorus' | 'bridge' | 'intro' | 'outro' | 'title'

// Raw shape as written in JSON — content lines can be a flat array or grouped sub-arrays
export interface RawSlide {
  id: string
  type: SlideType
  number?: number
  label?: Partial<Record<Language, string | string[]>>
  content: Partial<Record<Language, string | string[] | string[][]>>
}

// Runtime shape — content is normalized to string; contentGroups holds sub-array structure if defined
export interface Slide {
  id: string
  type: SlideType
  number?: number
  label?: Partial<Record<Language, string>>
  content: Partial<Record<Language, string>>
  contentGroups?: Partial<Record<Language, string[][]>>
}

export type ContentType = 'hymn' | 'prayer' | 'reading' | 'announcement' | 'liturgy'

export interface Theme {
  id: string
  name: string
  background: TemplateBackground
  textColor: string
}

// Shape as written in JSON files — contributors never declare languages explicitly
export interface RawContentItem {
  id: string
  type: ContentType
  title: Partial<Record<Language, string>>
  subtitle?: Partial<Record<Language, string>>
  tags: string[]
  slides: RawSlide[]
  columns?: number        // fallback lines-per-row for flat-array slides; defaults to 2
  defaultTemplateId?: string
  media?: string[]
  createdAt: string
  updatedAt: string
}

// Runtime shape — languages derived automatically from slide content keys
export interface ContentItem extends Omit<RawContentItem, 'slides'> {
  languages: Language[]
  slides: Slide[]
}

export type LayoutType =
  | 'single'
  | 'columns-2'
  | 'columns-3'
  | 'columns-4'
  | 'rows-2'
  | 'rows-3'

export type BackgroundType = 'color' | 'image' | 'gradient'

export interface TemplateBackground {
  type: BackgroundType
  value: string
}

export interface LanguageStyle {
  fontFamily?: string
  fontSize?: 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl'
  color?: string
  weight?: 'normal' | 'medium' | 'semibold' | 'bold'
  italic?: boolean
}

export interface Template {
  id: string
  name: string
  description: string
  layout: LayoutType
  maxLanguages: number
  background: TemplateBackground
  textColor: string
  languageStyles: Partial<Record<Language, LanguageStyle>>
  showSlideType: boolean
  showVerseNumber: boolean
  linesPerRow?: number  // rows layout only; defaults to 2
}

export interface PresentationState {
  contentItem: ContentItem
  templateId: string
  activeLanguages: Language[]
  currentSlideIndex: number
  isFullscreen: boolean
}

export interface AppConfig {
  name: string
  logo?: string
  defaultLanguages: Language[]
  theme: {
    primary: string
  }
}
