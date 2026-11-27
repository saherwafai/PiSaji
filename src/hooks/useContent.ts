import type { ContentItem, ContentType, RawContentItem, RawSlide, Slide } from '../types'

const modules = import.meta.glob(
  ['../content/**/*.json', '!../content/**/_*.json'],
  { eager: true }
)

function normalizeSlide(raw: RawSlide): Slide {
  const content: Slide['content'] = {}
  const contentGroups: NonNullable<Slide['contentGroups']> = {}

  for (const [lang, value] of Object.entries(raw.content)) {
    if (Array.isArray(value) && value.length > 0 && Array.isArray(value[0])) {
      // Nested string[][] — explicit groups
      const groups = value as string[][]
      content[lang] = groups.flat().join('\n')
      contentGroups[lang] = groups
    } else {
      // Flat string | string[] — no grouping info
      content[lang] = Array.isArray(value) ? (value as string[]).join('\n') : value as string
    }
  }

  return {
    id: raw.id,
    type: raw.type,
    ...(raw.number !== undefined ? { number: raw.number } : {}),
    ...(raw.label ? { label: raw.label as Slide['label'] } : {}),
    content,
    ...(Object.keys(contentGroups).length > 0 ? { contentGroups } : {}),
  }
}

function normalize(raw: RawContentItem): ContentItem {
  const slides = raw.slides.map(normalizeSlide)
  const languages = [...new Set(slides.flatMap(s => Object.keys(s.content)))]
  return { ...raw, slides, languages }
}

const allContent: ContentItem[] = Object.values(modules)
  .map(m => normalize((m as { default: RawContentItem }).default))
  .sort((a, b) => a.id.localeCompare(b.id))

export const getAllContent = (): ContentItem[] => allContent

export const getByType = (type: ContentType): ContentItem[] =>
  allContent.filter(item => item.type === type)

export const getById = (id: string): ContentItem | undefined =>
  allContent.find(item => item.id === id)

export const searchContent = (query: string): ContentItem[] => {
  const q = query.toLowerCase()
  return allContent.filter(item => {
    const titles = Object.values(item.title).join(' ').toLowerCase()
    const tags = item.tags.join(' ').toLowerCase()
    const slideText = item.slides
      .flatMap(s => Object.values(s.content))
      .join(' ')
      .toLowerCase()
    return titles.includes(q) || tags.includes(q) || slideText.includes(q)
  })
}

export const CONTENT_TYPE_LABELS: Record<ContentType, string> = {
  hymn: 'Hymns',
  prayer: 'Prayers',
  reading: 'Readings',
  announcement: 'Announcements',
  liturgy: 'Liturgy',
}
