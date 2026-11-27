import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import {
  ChevronLeft, ChevronRight, Columns2,
  Maximize2, Minimize2, Moon, Square, Sun, X, AlignJustify,
} from 'lucide-react'
import { getById } from '../../hooks/useContent'
import { getTemplate, defaultTemplateForType } from '../../templates'
import { getTheme, THEMES } from '../../themes'
import { LANGUAGES } from '../../types'
import type { Language, Slide } from '../../types'
import { SlideRenderer } from './SlideRenderer'
import clsx from 'clsx'

function expandWithChorus(slides: Slide[]): Slide[] {
  const chorus = slides.find(s => s.type === 'chorus')
  if (!chorus) return slides
  const result: Slide[] = []
  if (slides[0]?.type === 'chorus') {
    result.push(chorus)
  }
  for (const slide of slides) {
    if (slide.type === 'chorus') continue
    result.push(slide)
    if (slide.type === 'verse') {
      result.push({ ...chorus, id: `${chorus.id}__after__${slide.id}` })
    }
  }
  return result
}

const FONT_SCALE_STEPS = [0.65, 0.8, 1.0, 1.2, 1.45, 1.7, 2.0]

const LAYOUT_BUTTONS = [
  { id: 'single',  icon: <Square size={16} />,       title: 'Single' },
  { id: 'columns', icon: <Columns2 size={16} />,     title: '2–4 Columns' },
  { id: 'rows',    icon: <AlignJustify size={16} />, title: 'Rows' },
]

// Normalize old -dark IDs from JSON files or URL params to the new theme-neutral IDs
const TEMPLATE_ID_ALIASES: Record<string, string> = {
  'single-dark': 'single',
  'columns-dark': 'columns',
  'rows-dark': 'rows',
}

export default function PresentationView() {
  const { id } = useParams<{ id: string }>()
  const [searchParams] = useSearchParams()
  const navigate = useNavigate()

  const item = id ? getById(id) : undefined

  const rawTemplateId = searchParams.get('template') ?? item?.defaultTemplateId ?? defaultTemplateForType(item?.type ?? 'hymn')
  const [templateId, setTemplateId] = useState(TEMPLATE_ID_ALIASES[rawTemplateId] ?? rawTemplateId)
  const [themeId, setThemeId] = useState('dark')
  const [slideIndex, setSlideIndex] = useState(0)
  const [activeLangs, setActiveLangs] = useState<Language[]>(
    item ? (item.languages as Language[]) : ['en']
  )
  const [fontScaleIdx, setFontScaleIdx] = useState(2) // default = 1.0
  const [showControls, setShowControls] = useState(true)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const hideTimer = useRef<ReturnType<typeof setTimeout>>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const rowsContainerRef = useRef<HTMLDivElement>(null)
  const rowsGroupRef = useRef<HTMLDivElement>(null)

  const template  = getTemplate(templateId)
  const theme     = getTheme(themeId)
  const effectiveTemplate = { ...template, background: theme.background, textColor: theme.textColor }
  const rawSlides = item?.slides ?? []
  const slides    = expandWithChorus(rawSlides)
  const slide     = slides[slideIndex]
  const fontScale = FONT_SCALE_STEPS[fontScaleIdx]

  // DOM-measured auto-fit for rows layout: fires before paint so no flash
  const [measuredFit, setMeasuredFit] = useState<number | null>(null)
  const lastMeasureKey = useRef('')

  // After every render, re-measure and iterate until content fits
  useLayoutEffect(() => {
    if (templateId !== 'rows') { setMeasuredFit(null); return }
    const container = rowsContainerRef.current
    const group = rowsGroupRef.current
    if (!container || !group) return

    // Re-run when user scale, slide, active languages, or container dimensions change.
    // Does NOT include effectiveScale: spans use whitespace:nowrap so height is linear
    // in font size — one pass gives the exact fit, no iteration needed.
    const key = [
      fontScaleIdx,
      slide?.id,
      activeLangs.join(','),
      container.clientHeight,
      container.clientWidth,
    ].join('|')
    if (key === lastMeasureKey.current) return
    lastMeasureKey.current = key

    const availH = container.clientHeight
    const contentH = group.clientHeight
    if (contentH <= 0 || availH <= 0) return

    const effectiveScale = measuredFit ?? fontScale
    const idealScale = effectiveScale * (availH * 0.95 / contentH)
    setMeasuredFit(Math.min(fontScale, idealScale))
  })

  const effectiveFontScale = templateId === 'rows'
    ? (measuredFit ?? fontScale)
    : fontScale

  const resetHideTimer = useCallback(() => {
    setShowControls(true)
    if (hideTimer.current) clearTimeout(hideTimer.current)
    hideTimer.current = setTimeout(() => setShowControls(false), 3000)
  }, [])

  useEffect(() => {
    resetHideTimer()
    return () => { if (hideTimer.current) clearTimeout(hideTimer.current) }
  }, [resetHideTimer])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown' || e.key === ' ')
        setSlideIndex(i => Math.min(i + 1, slides.length - 1))
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp')
        setSlideIndex(i => Math.max(i - 1, 0))
      if (e.key === '+' || e.key === '=')
        setFontScaleIdx(i => Math.min(i + 1, FONT_SCALE_STEPS.length - 1))
      if (e.key === '-')
        setFontScaleIdx(i => Math.max(i - 1, 0))
      if (e.key === 'Escape') {
        if (isFullscreen) document.exitFullscreen()
        else navigate(-1)
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [slides.length, navigate, isFullscreen])

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(!!document.fullscreenElement)
    document.addEventListener('fullscreenchange', onFsChange)
    return () => document.removeEventListener('fullscreenchange', onFsChange)
  }, [])

  useEffect(() => {
    const onResize = () => setMeasuredFit(null)
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  const toggleFullscreen = () => {
    if (!isFullscreen) containerRef.current?.requestFullscreen()
    else document.exitFullscreen()
  }

  const toggleLang = (lang: Language) => {
    setActiveLangs(prev =>
      prev.includes(lang)
        ? prev.length > 1 ? prev.filter(l => l !== lang) : prev
        : [...prev, lang]
    )
  }

  if (!item || !slide) {
    return (
      <div className="h-screen flex items-center justify-center bg-black text-white">
        <p>Content not found.</p>
      </div>
    )
  }

  return (
    <div
      ref={containerRef}
      className="relative w-full h-screen bg-black overflow-hidden"
      onMouseMove={resetHideTimer}
      style={{ cursor: showControls ? 'default' : 'none' }}
    >
      {/* Slide */}
      <div className="absolute inset-0">
        <SlideRenderer
          slide={slide}
          template={effectiveTemplate}
          activeLanguages={activeLangs}
          fontScale={effectiveFontScale}
          linesPerRow={item.columns}
          rowsContainerRef={rowsContainerRef}
          rowsGroupRef={rowsGroupRef}
        />
      </div>

      {/* Slide dots */}
      <div className={clsx(
        'absolute bottom-6 left-1/2 -translate-x-1/2 flex gap-2 transition-opacity duration-300',
        showControls ? 'opacity-80' : 'opacity-0 pointer-events-none'
      )}>
        {slides.map((s, i) => (
          <button
            key={s.id}
            onClick={() => setSlideIndex(i)}
            className={clsx(
              'rounded-full transition-all',
              i === slideIndex
                ? 'w-6 h-2 bg-white'
                : s.type === 'chorus'
                  ? 'w-2 h-2 bg-white/25 hover:bg-white/50'
                  : 'w-2 h-2 bg-white/50 hover:bg-white/70'
            )}
          />
        ))}
      </div>

      {/* Prev / Next */}
      <button
        onClick={() => setSlideIndex(i => Math.max(i - 1, 0))}
        className={clsx(
          'absolute left-4 top-1/2 -translate-y-1/2 p-3 rounded-full bg-white/10 hover:bg-white/25 text-white transition-all duration-300',
          showControls ? 'opacity-100' : 'opacity-0 pointer-events-none',
          slideIndex === 0 && 'invisible'
        )}
      >
        <ChevronLeft size={28} />
      </button>
      <button
        onClick={() => setSlideIndex(i => Math.min(i + 1, slides.length - 1))}
        className={clsx(
          'absolute right-4 top-1/2 -translate-y-1/2 p-3 rounded-full bg-white/10 hover:bg-white/25 text-white transition-all duration-300',
          showControls ? 'opacity-100' : 'opacity-0 pointer-events-none',
          slideIndex === slides.length - 1 && 'invisible'
        )}
      >
        <ChevronRight size={28} />
      </button>

      {/* Top bar */}
      <div className={clsx(
        'absolute top-0 left-0 right-0 flex items-center justify-between px-6 py-4 bg-gradient-to-b from-black/70 to-transparent transition-opacity duration-300',
        showControls ? 'opacity-100' : 'opacity-0 pointer-events-none'
      )}>
        {/* Left: close */}
        <button
          onClick={() => navigate(-1)}
          className="text-white/70 hover:text-white flex items-center gap-2 shrink-0"
        >
          <X size={20} />
          <span className="text-sm max-w-[200px] truncate">
            {item.title.en ?? item.title.ar ?? item.title.fr}
          </span>
        </button>

        {/* Right: controls */}
        <div className="flex items-center gap-1 flex-wrap justify-end">

          {/* Language toggles */}
          <div className="flex gap-1 mr-2">
            {LANGUAGES.filter(l => item.languages.includes(l)).map(lang => (
              <button
                key={lang}
                onClick={() => toggleLang(lang)}
                className={clsx(
                  'px-3 py-1 rounded-full text-xs font-medium transition-all',
                  activeLangs.includes(lang)
                    ? 'bg-white text-black'
                    : 'bg-white/15 text-white/60 hover:bg-white/25'
                )}
              >
                {lang.toUpperCase()}
              </button>
            ))}
          </div>

          {/* Divider */}
          <div className="w-px h-5 bg-white/20 mx-1" />

          {/* Layout buttons */}
          <div className="flex gap-1">
            {LAYOUT_BUTTONS.map(t => (
              <button
                key={t.id}
                onClick={() => setTemplateId(t.id)}
                title={t.title}
                className={clsx(
                  'p-2 rounded transition-all',
                  templateId === t.id
                    ? 'bg-white text-black'
                    : 'text-white/60 hover:text-white hover:bg-white/15'
                )}
              >
                {t.icon}
              </button>
            ))}
          </div>

          {/* Divider */}
          <div className="w-px h-5 bg-white/20 mx-1" />

          {/* Theme toggle */}
          <div className="flex gap-1">
            {THEMES.map(t => (
              <button
                key={t.id}
                onClick={() => setThemeId(t.id)}
                title={`${t.name} theme`}
                className={clsx(
                  'p-2 rounded transition-all',
                  themeId === t.id
                    ? 'bg-white text-black'
                    : 'text-white/60 hover:text-white hover:bg-white/15'
                )}
              >
                {t.id === 'dark' ? <Moon size={16} /> : <Sun size={16} />}
              </button>
            ))}
          </div>

          {/* Divider */}
          <div className="w-px h-5 bg-white/20 mx-1" />

          {/* Font size */}
          <div className="flex items-center gap-1">
            <button
              onClick={() => setFontScaleIdx(i => Math.max(i - 1, 0))}
              disabled={fontScaleIdx === 0}
              title="Decrease font size (−)"
              className="w-8 h-8 flex items-center justify-center rounded text-white/60 hover:text-white hover:bg-white/15 disabled:opacity-30 disabled:cursor-not-allowed transition-all text-sm font-bold"
            >
              A−
            </button>
            <span className="text-white/40 text-xs w-9 text-center tabular-nums">
              {Math.round(fontScale * 100)}%
            </span>
            <button
              onClick={() => setFontScaleIdx(i => Math.min(i + 1, FONT_SCALE_STEPS.length - 1))}
              disabled={fontScaleIdx === FONT_SCALE_STEPS.length - 1}
              title="Increase font size (+)"
              className="w-8 h-8 flex items-center justify-center rounded text-white/60 hover:text-white hover:bg-white/15 disabled:opacity-30 disabled:cursor-not-allowed transition-all text-base font-bold"
            >
              A+
            </button>
          </div>

          {/* Divider */}
          <div className="w-px h-5 bg-white/20 mx-1" />

          {/* Fullscreen */}
          <button
            onClick={toggleFullscreen}
            title={isFullscreen ? 'Exit fullscreen' : 'Enter fullscreen'}
            className="p-2 text-white/60 hover:text-white hover:bg-white/15 rounded transition-all"
          >
            {isFullscreen ? <Minimize2 size={18} /> : <Maximize2 size={18} />}
          </button>

        </div>
      </div>

      {/* Slide type badge (bottom-right) */}
      {slide.type === 'chorus' && (
        <div className={clsx(
          'absolute bottom-14 right-6 text-xs text-white/30 uppercase tracking-widest transition-opacity duration-300',
          showControls ? 'opacity-100' : 'opacity-0'
        )}>
          Chorus
        </div>
      )}
    </div>
  )
}
