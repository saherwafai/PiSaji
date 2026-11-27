import { useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Play } from 'lucide-react'
import { getById } from '../hooks/useContent'
import { LANGUAGE_LABELS, LANGUAGE_DIR } from '../types'
import type { Language } from '../types'
import clsx from 'clsx'

export default function ItemPage() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const item = id ? getById(id) : undefined

  if (!item) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-[rgb(var(--color-muted))]">Item not found.</p>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[rgb(var(--color-bg))]">
      <header className="border-b border-[rgb(var(--color-border))] px-6 py-4 flex items-center gap-4">
        <button onClick={() => navigate(-1)} className="text-[rgb(var(--color-muted))] hover:text-[rgb(var(--color-text))]">
          <ArrowLeft size={20} />
        </button>
        <div className="flex-1">
          <p className="text-xs text-[rgb(var(--color-muted))] uppercase tracking-wider">{item.type}</p>
          <h1 className="font-bold text-[rgb(var(--color-text))]">
            {item.title.en ?? item.title.ar}
          </h1>
          {item.title.ar && item.title.en && (
            <p className="text-sm text-[rgb(var(--color-muted))]" dir="rtl">{item.title.ar}</p>
          )}
        </div>
        <button
          onClick={() => navigate(`/present/${item.id}`)}
          className="flex items-center gap-2 px-5 py-2 rounded-lg bg-[rgb(var(--color-primary))] text-white font-medium hover:opacity-90 transition-opacity"
        >
          <Play size={16} fill="currentColor" />
          Present
        </button>
      </header>

      <div className="max-w-5xl mx-auto px-6 py-8 space-y-6">
        {item.slides.map(slide => (
          <div key={slide.id} className="bg-[rgb(var(--color-surface))] border border-[rgb(var(--color-border))] rounded-xl overflow-hidden">
            <div className="px-5 py-3 border-b border-[rgb(var(--color-border))] flex items-center gap-3">
              <span className="text-xs uppercase tracking-widest text-[rgb(var(--color-muted))]">
                {slide.type}{slide.number != null ? ` ${slide.number}` : ''}
              </span>
            </div>
            <div className={clsx('grid', item.languages.length > 1 ? 'md:grid-cols-2' : 'grid-cols-1')}>
              {(item.languages as Language[]).map((lang, i) => {
                const text = slide.content[lang]
                if (!text) return null
                return (
                  <div
                    key={lang}
                    className={clsx('px-5 py-4', i > 0 && 'border-t md:border-t-0 md:border-l border-[rgb(var(--color-border))]')}
                  >
                    <p className="text-xs text-[rgb(var(--color-muted))] mb-2">{LANGUAGE_LABELS[lang]}</p>
                    <p
                      lang={lang}
                      dir={LANGUAGE_DIR[lang]}
                      className="whitespace-pre-line text-[rgb(var(--color-text))] leading-relaxed"
                    >
                      {text}
                    </p>
                  </div>
                )
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
