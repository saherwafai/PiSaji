import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, Play, Music, BookOpen, BookMarked, Megaphone, Church, List, ArrowUpAZ, ChevronRight, ArrowLeft } from 'lucide-react'
import { getAllContent, searchContent, CONTENT_TYPE_LABELS, getByType } from '../hooks/useContent'
import type { ContentItem, ContentType } from '../types'
import { LANGUAGE_LABELS } from '../types'
import type { Language } from '../types'
import clsx from 'clsx'

const TYPE_ICONS: Record<ContentType, React.ReactNode> = {
  hymn: <Music size={16} />,
  prayer: <BookOpen size={16} />,
  reading: <BookMarked size={16} />,
  announcement: <Megaphone size={16} />,
  liturgy: <Church size={16} />,
}

type IndexMode = 'subject' | 'alpha'

interface Group {
  heading: string
  items: ContentItem[]
}

function groupBySubject(items: ContentItem[]): Group[] {
  const tagMap = new Map<string, ContentItem[]>()
  for (const item of items) {
    const tags = item.tags.length > 0 ? item.tags : ['other']
    for (const tag of tags) {
      const bucket = tagMap.get(tag) ?? []
      bucket.push(item)
      tagMap.set(tag, bucket)
    }
  }
  return Array.from(tagMap.entries())
    .sort(([a], [b]) => {
      if (a === 'other') return 1
      if (b === 'other') return -1
      return a.localeCompare(b)
    })
    .map(([heading, items]) => ({
      heading: heading.charAt(0).toUpperCase() + heading.slice(1),
      items,
    }))
}

function groupByAlpha(items: ContentItem[]): Group[] {
  const letterMap = new Map<string, ContentItem[]>()
  for (const item of items) {
    const first = (item.title.en ?? item.title.fr ?? item.title.ar ?? '')[0]?.toUpperCase() ?? '?'
    const letter = /[A-Z]/.test(first) ? first : '#'
    const bucket = letterMap.get(letter) ?? []
    bucket.push(item)
    letterMap.set(letter, bucket)
  }
  return Array.from(letterMap.entries())
    .sort(([a], [b]) => {
      if (a === '#') return 1
      if (b === '#') return -1
      return a.localeCompare(b)
    })
    .map(([heading, bucket]) => ({
      heading,
      items: bucket.sort((a, b) => {
        const ta = a.title.en ?? a.title.fr ?? ''
        const tb = b.title.en ?? b.title.fr ?? ''
        return ta.localeCompare(tb)
      }),
    }))
}

function GroupRow({ heading, count, onClick }: { heading: string; count: number; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="w-full flex items-center gap-4 px-4 py-3.5 hover:bg-white/5 transition-colors text-left border-b border-[rgb(var(--color-border))] last:border-b-0"
    >
      <span className="font-medium text-[rgb(var(--color-text))] flex-1">{heading}</span>
      <span className="text-sm text-[rgb(var(--color-muted))]">{count} {count === 1 ? 'hymn' : 'hymns'}</span>
      <ChevronRight size={16} className="text-[rgb(var(--color-muted))] shrink-0" />
    </button>
  )
}

function HymnRow({ item }: { item: ContentItem }) {
  const navigate = useNavigate()
  const title = item.title.en ?? item.title.ar ?? item.title.fr ?? ''
  const subtitle = item.subtitle?.en ?? item.title.ar ?? ''

  return (
    <div className="flex items-center gap-4 py-3 px-4 hover:bg-white/5 transition-colors group border-b border-[rgb(var(--color-border))] last:border-b-0">
      <div className="flex-1 min-w-0">
        <span className="font-medium text-[rgb(var(--color-text))] truncate block">{title}</span>
        {subtitle && subtitle !== title && (
          <span className="text-sm text-[rgb(var(--color-muted))] truncate block">{subtitle}</span>
        )}
      </div>
      <div className="flex items-center gap-1.5 shrink-0">
        {item.languages.map((lang: Language) => (
          <span
            key={lang}
            className="text-xs px-1.5 py-0.5 rounded bg-white/5 text-[rgb(var(--color-muted))] border border-[rgb(var(--color-border))]"
          >
            {lang.toUpperCase()}
          </span>
        ))}
      </div>
      <div className="flex gap-2 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
        <button
          onClick={() => navigate(`/present/${item.id}`)}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[rgb(var(--color-primary))] text-white text-sm font-medium hover:opacity-90 transition-opacity"
        >
          <Play size={12} fill="currentColor" />
          Present
        </button>
        <button
          onClick={() => navigate(`/item/${item.id}`)}
          className="px-3 py-1.5 rounded-lg border border-[rgb(var(--color-border))] text-[rgb(var(--color-muted))] text-sm hover:text-[rgb(var(--color-text))] transition-colors"
        >
          View
        </button>
      </div>
    </div>
  )
}

function ContentCard({ item }: { item: ContentItem }) {
  const navigate = useNavigate()
  const title = item.title.en ?? item.title.ar ?? item.title.fr ?? ''
  const subtitle = item.subtitle?.en ?? item.title.ar ?? ''

  return (
    <div className="group bg-[rgb(var(--color-surface))] border border-[rgb(var(--color-border))] rounded-xl p-5 flex flex-col gap-3 hover:border-[rgb(var(--color-primary))/50] transition-all">
      <div className="flex items-start justify-between gap-3">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[rgb(var(--color-muted))]">{TYPE_ICONS[item.type]}</span>
            <span className="text-xs text-[rgb(var(--color-muted))] uppercase tracking-wider">{item.type}</span>
          </div>
          <h3 className="font-semibold text-[rgb(var(--color-text))] truncate">{title}</h3>
          {subtitle && subtitle !== title && (
            <p className="text-sm text-[rgb(var(--color-muted))] truncate mt-0.5">{subtitle}</p>
          )}
        </div>
      </div>
      <div className="flex items-center gap-2 flex-wrap">
        {item.languages.map((lang: Language) => (
          <span key={lang} className="text-xs px-2 py-0.5 rounded-full bg-white/5 text-[rgb(var(--color-muted))] border border-[rgb(var(--color-border))]">
            {LANGUAGE_LABELS[lang as Language]}
          </span>
        ))}
      </div>
      {item.tags.length > 0 && (
        <div className="flex items-center gap-2 flex-wrap">
          {item.tags.map((tag: string) => (
            <span key={tag} className="text-xs text-[rgb(var(--color-muted))]">#{tag}</span>
          ))}
        </div>
      )}
      <div className="flex gap-2 mt-auto pt-2 border-t border-[rgb(var(--color-border))]">
        <button
          onClick={() => navigate(`/present/${item.id}`)}
          className="flex-1 flex items-center justify-center gap-2 py-2 rounded-lg bg-[rgb(var(--color-primary))] text-white text-sm font-medium hover:opacity-90 transition-opacity"
        >
          <Play size={14} fill="currentColor" />
          Present
        </button>
        <button
          onClick={() => navigate(`/item/${item.id}`)}
          className="px-4 py-2 rounded-lg border border-[rgb(var(--color-border))] text-[rgb(var(--color-muted))] text-sm hover:text-[rgb(var(--color-text))] hover:border-[rgb(var(--color-text))/30] transition-all"
        >
          View
        </button>
      </div>
    </div>
  )
}

const TYPES: Array<ContentType | 'all'> = ['all', 'hymn', 'prayer', 'reading', 'liturgy', 'announcement']

export default function LibraryPage() {
  const [query, setQuery] = useState('')
  const [activeType, setActiveType] = useState<ContentType | 'all'>('all')
  const [indexMode, setIndexMode] = useState<IndexMode>('subject')
  const [selectedGroup, setSelectedGroup] = useState<string | null>(null)

  const results = query
    ? searchContent(query)
    : activeType === 'all'
      ? getAllContent()
      : getByType(activeType)

  const showIndexView = activeType === 'hymn' && !query

  const groups: Group[] = showIndexView
    ? indexMode === 'subject'
      ? groupBySubject(results)
      : groupByAlpha(results)
    : []

  const activeGroup = selectedGroup != null
    ? groups.find(g => g.heading === selectedGroup) ?? null
    : null

  function switchIndexMode(mode: IndexMode) {
    setIndexMode(mode)
    setSelectedGroup(null)
  }

  function switchType(type: ContentType | 'all') {
    setActiveType(type)
    setQuery('')
    setSelectedGroup(null)
  }

  return (
    <div className="min-h-screen bg-[rgb(var(--color-bg))]">
      {/* Header */}
      <header className="border-b border-[rgb(var(--color-border))] px-6 py-4 flex items-center gap-4">
        <h1 className="text-lg font-bold text-[rgb(var(--color-text))]">Church Presenter</h1>
        <div className="flex-1 relative max-w-md">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-[rgb(var(--color-muted))]" />
          <input
            type="text"
            placeholder="Search hymns, prayers, readings..."
            value={query}
            onChange={e => { setQuery(e.target.value); setSelectedGroup(null) }}
            className="w-full pl-9 pr-4 py-2 rounded-lg bg-[rgb(var(--color-surface))] border border-[rgb(var(--color-border))] text-[rgb(var(--color-text))] placeholder:text-[rgb(var(--color-muted))] text-sm focus:outline-none focus:border-[rgb(var(--color-primary))]"
          />
        </div>
      </header>

      <div className="px-6 py-6 max-w-4xl mx-auto">
        {/* Type filter tabs + index toggle */}
        <div className="flex items-center gap-2 mb-6 flex-wrap">
          <div className="flex gap-2 flex-wrap flex-1">
            {TYPES.map(type => (
              <button
                key={type}
                onClick={() => switchType(type)}
                className={clsx(
                  'px-4 py-1.5 rounded-full text-sm font-medium transition-all',
                  activeType === type && !query
                    ? 'bg-[rgb(var(--color-primary))] text-white'
                    : 'bg-[rgb(var(--color-surface))] text-[rgb(var(--color-muted))] border border-[rgb(var(--color-border))] hover:text-[rgb(var(--color-text))]'
                )}
              >
                {type === 'all' ? 'All' : CONTENT_TYPE_LABELS[type]}
              </button>
            ))}
          </div>

          {showIndexView && (
            <div className="flex items-center gap-1 bg-[rgb(var(--color-surface))] border border-[rgb(var(--color-border))] rounded-lg p-1">
              <button
                onClick={() => switchIndexMode('subject')}
                className={clsx(
                  'flex items-center gap-1.5 px-3 py-1 rounded text-sm font-medium transition-all',
                  indexMode === 'subject'
                    ? 'bg-[rgb(var(--color-primary))] text-white'
                    : 'text-[rgb(var(--color-muted))] hover:text-[rgb(var(--color-text))]'
                )}
              >
                <List size={14} />
                By Subject
              </button>
              <button
                onClick={() => switchIndexMode('alpha')}
                className={clsx(
                  'flex items-center gap-1.5 px-3 py-1 rounded text-sm font-medium transition-all',
                  indexMode === 'alpha'
                    ? 'bg-[rgb(var(--color-primary))] text-white'
                    : 'text-[rgb(var(--color-muted))] hover:text-[rgb(var(--color-text))]'
                )}
              >
                <ArrowUpAZ size={14} />
                A–Z
              </button>
            </div>
          )}
        </div>

        {/* Results */}
        {results.length === 0 ? (
          <div className="text-center py-20 text-[rgb(var(--color-muted))]">
            <p className="text-lg">No content found</p>
            <p className="text-sm mt-1">Try a different search or category</p>
          </div>
        ) : showIndexView ? (
          activeGroup ? (
            /* Hymn list inside a category */
            <div>
              {/* Breadcrumb + back */}
              <div className="flex items-center gap-2 text-sm mb-5">
                <button
                  onClick={() => setSelectedGroup(null)}
                  className="flex items-center gap-1.5 text-[rgb(var(--color-muted))] hover:text-[rgb(var(--color-text))] transition-colors"
                >
                  <ArrowLeft size={14} />
                  Hymns
                </button>
                <span className="text-[rgb(var(--color-border))]">/</span>
                <span className="text-[rgb(var(--color-text))] font-medium">{activeGroup.heading}</span>
              </div>
              <div className="bg-[rgb(var(--color-surface))] border border-[rgb(var(--color-border))] rounded-xl overflow-hidden">
                {activeGroup.items.map(item => <HymnRow key={item.id} item={item} />)}
              </div>
            </div>
          ) : (
            /* Category list */
            <div className="bg-[rgb(var(--color-surface))] border border-[rgb(var(--color-border))] rounded-xl overflow-hidden">
              {groups.map(group => (
                <GroupRow
                  key={group.heading}
                  heading={group.heading}
                  count={group.items.length}
                  onClick={() => setSelectedGroup(group.heading)}
                />
              ))}
            </div>
          )
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {results.map((item: ContentItem) => <ContentCard key={item.id} item={item} />)}
          </div>
        )}
      </div>

      <footer className="border-t border-[rgb(var(--color-border))] mt-12 px-6 py-4 flex items-center justify-center gap-2 text-sm text-[rgb(var(--color-muted))]">
        <span>Open source —</span>
        <a
          href="https://github.com/saherwafai/PiSaji"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1.5 hover:text-[rgb(var(--color-text))] transition-colors"
        >
          <svg height="16" viewBox="0 0 16 16" width="16" fill="currentColor" aria-hidden="true">
            <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z"/>
          </svg>
          github.com/saherwafai/PiSaji
        </a>
      </footer>
    </div>
  )
}
