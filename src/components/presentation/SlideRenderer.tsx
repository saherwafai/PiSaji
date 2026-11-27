import React from 'react'
import { LANGUAGE_DIR, LANGUAGE_LABELS, LANGUAGE_SORT_LAST } from '../../types'
import type { Language, Slide, Template } from '../../types'
import clsx from 'clsx'

// Base font sizes in rem
const BASE_SIZES: Record<string, number> = {
  sm:   0.875,
  md:   1,
  lg:   1.2,
  xl:   1.45,
  '2xl': 1.75,
  '3xl': 2.1,
}

// Arabic always goes last (rightmost column / bottom row)
function sortLanguages(langs: Language[]): Language[] {
  return [...langs].sort((a, b) => {
    if (LANGUAGE_SORT_LAST.has(a)) return 1
    if (LANGUAGE_SORT_LAST.has(b)) return -1
    return 0
  })
}

interface SlideTextProps {
  lang: Language
  text: string
  template: Template
  fontScale: number
  dimmed?: boolean
  centerText?: boolean
  textAlign?: 'left' | 'right' | 'justify'
}

function SlideText({ lang, text, template, fontScale, dimmed, centerText, textAlign }: SlideTextProps) {
  const style = template.languageStyles[lang] ?? {}
  const baseRem = BASE_SIZES[style.fontSize ?? 'xl']
  const dir = LANGUAGE_DIR[lang]

  const alignClass = centerText      ? 'text-center'
    : textAlign === 'right'          ? 'text-right'
    : textAlign === 'justify'        ? 'text-justify'
    : textAlign === 'left'           ? 'text-left'
    : dir === 'rtl'                  ? 'text-right'
    : 'text-left'

  return (
    <div
      lang={lang}
      dir={dir}
      className={clsx(
        'whitespace-pre-line flex-1 px-8 py-4 leading-relaxed transition-opacity',
        dimmed ? 'opacity-35' : 'opacity-100',
        alignClass,
      )}
      style={{
        fontSize: `${baseRem * fontScale}rem`,
        fontWeight: style.weight === 'bold' ? 700 : style.weight === 'semibold' ? 600 : style.weight === 'medium' ? 500 : 400,
        fontStyle: style.italic ? 'italic' : 'normal',
        color: style.color ?? template.textColor,
        lineHeight: 1.7,
      }}
    >
      {text}
    </div>
  )
}

interface SlideRendererProps {
  slide: Slide
  template: Template
  activeLanguages: Language[]
  fontScale?: number
  linesPerRow?: number
  rowsContainerRef?: React.RefObject<HTMLDivElement | null>
  rowsGroupRef?: React.RefObject<HTMLDivElement | null>
}

export function SlideRenderer({ slide, template, activeLanguages, fontScale = 1, linesPerRow, rowsContainerRef, rowsGroupRef }: SlideRendererProps) {
  const available = sortLanguages(
    activeLanguages.filter(lang => !!slide.content[lang])
  )

  const bgStyle =
    template.background.type === 'color'
      ? { backgroundColor: template.background.value }
      : template.background.type === 'image'
        ? { backgroundImage: `url(${template.background.value})`, backgroundSize: 'cover', backgroundPosition: 'center' }
        : { background: template.background.value }

  const isColumns = template.layout === 'columns-2' || template.layout === 'columns-3' || template.layout === 'columns-4'
  const isRows    = template.layout === 'rows-2' || template.layout === 'rows-3'
  const isSingle  = template.layout === 'single'

  return (
    <div className="w-full h-full flex flex-col select-none" style={bgStyle}>

      {/* Slide type label */}
      {template.showSlideType && (
        <div className="shrink-0 px-8 pt-5 pb-2 flex items-center gap-3">
          <span
            className="text-xs uppercase tracking-widest font-semibold px-3 py-1 rounded-full border opacity-50"
            style={{ borderColor: template.textColor + '40', color: template.textColor }}
          >
            {slide.type}{slide.number != null ? ` ${slide.number}` : ''}
          </span>
          <span className="text-xs opacity-30" style={{ color: template.textColor }}>
            {available.map(l => LANGUAGE_LABELS[l]).join(' · ')}
          </span>
        </div>
      )}

      {/* Content */}
      <div className="flex-1 flex overflow-hidden">
        <div className={clsx(
          'w-full max-w-[1600px] mx-auto flex overflow-hidden',
          isColumns && 'flex-row',
          isRows    && 'flex-col',
          isSingle  && 'items-center justify-center',
        )}>

          {/* ── SINGLE ── */}
          {isSingle && available[0] && (
            <div className="w-full max-w-3xl mx-auto px-12">
              <SlideText lang={available[0]} text={slide.content[available[0]]!} template={template} fontScale={fontScale} centerText />
            </div>
          )}

          {/* ── COLUMNS ── */}
          {isColumns && available.map((lang, i) => {
            const n = available.length
            const colTextAlign: 'left' | 'right' | 'justify' =
              i === 0       ? 'right'
              : i === n - 1 ? 'left'
              : 'justify'
            return (
              <div
                key={lang}
                className={clsx('flex-1 flex flex-col min-w-0', i > 0 && 'border-l')}
                style={i > 0 ? { borderColor: template.textColor + '1a' } : undefined}
              >
                <div className="px-8 pt-2 pb-0 shrink-0">
                  <span className="text-xs uppercase tracking-wider opacity-25" style={{ color: template.textColor }}>
                    {LANGUAGE_LABELS[lang]}
                  </span>
                </div>
                <SlideText lang={lang} text={slide.content[lang]!} template={template} fontScale={fontScale} textAlign={colTextAlign} />
              </div>
            )
          })}

          {/* ── ROWS — single shared grid, language-by-language, groups define per-row column count ── */}
          {isRows && (() => {
            const n = linesPerRow ?? template.linesPerRow ?? 2

            // Resolve groups per language: authored sub-arrays or flat lines chunked by n
            const langGroups: Partial<Record<Language, string[][]>> = {}
            available.forEach(lang => {
              const authored = slide.contentGroups?.[lang]
              if (authored) {
                langGroups[lang] = authored
              } else {
                const lines = slide.content[lang]!.split('\n')
                const chunks: string[][] = []
                for (let i = 0; i < lines.length; i += n) chunks.push(lines.slice(i, i + n))
                langGroups[lang] = chunks
              }
            })

            // Max column count across all groups from all languages — drives the grid width
            const maxN = Math.max(
              ...available.flatMap(lang => (langGroups[lang] ?? []).map(g => g.length)),
              1
            )

            let gridRow = 1
            const items: React.ReactNode[] = []

            available.forEach((lang, langIdx) => {
              const dir    = LANGUAGE_DIR[lang]
              const lStyle = template.languageStyles[lang] ?? {}
              const baseRem = BASE_SIZES[lStyle.fontSize ?? 'xl']
              const textStyle: React.CSSProperties = {
                fontSize:   `${baseRem * fontScale}rem`,
                fontWeight: lStyle.weight === 'bold' ? 700 : lStyle.weight === 'semibold' ? 600 : lStyle.weight === 'medium' ? 500 : 400,
                fontStyle:  lStyle.italic ? 'italic' : 'normal',
                color:      lStyle.color ?? template.textColor,
                lineHeight: 1.7,
              }
              const groups = langGroups[lang] ?? []

              // Language label — spans full grid width
              items.push(
                <div
                  key={`hdr-${lang}`}
                  className={clsx(langIdx > 0 && 'border-t')}
                  style={{
                    gridColumn: `1 / ${maxN + 1}`,
                    gridRow,
                    paddingTop:    langIdx > 0 ? '0.5em' : 0,
                    paddingBottom: '0.1em',
                    paddingLeft:   '0.2em',
                    ...(langIdx > 0 ? { borderColor: template.textColor + '1a' } : undefined),
                  }}
                >
                  <span className="text-xs uppercase tracking-wider opacity-25" style={{ color: template.textColor }}>
                    {LANGUAGE_LABELS[lang]}
                  </span>
                </div>
              )
              gridRow++

              groups.forEach(group => {
                const gN = group.length

                if (gN === 1) {
                  // Single line → centered across full width
                  items.push(
                    <span
                      key={`${lang}-${gridRow}`}
                      lang={lang}
                      dir={dir}
                      style={{
                        gridColumn: `1 / ${maxN + 1}`,
                        gridRow,
                        whiteSpace: 'nowrap',
                        textAlign: 'center',
                        ...textStyle,
                      }}
                    >
                      {group[0]}
                    </span>
                  )
                } else if (gN >= maxN) {
                  // Full row: items in natural grid columns, inward-facing alignment
                  group.forEach((line, colIdx) => {
                    const ltrCol   = colIdx + 1
                    const physCol  = dir === 'rtl' ? maxN + 1 - ltrCol : ltrCol
                    const isMiddle = colIdx !== 0 && colIdx !== gN - 1
                    const cellAlign: React.CSSProperties =
                      isMiddle        ? { textAlign: 'justify', textAlignLast: 'justify' }
                      : physCol === 1 ? { textAlign: 'right' }
                      :                 { textAlign: 'left' }

                    items.push(
                      <span
                        key={`${lang}-${gridRow}-${colIdx}`}
                        lang={lang}
                        dir={dir}
                        style={{
                          gridColumn: physCol,
                          gridRow,
                          whiteSpace: 'nowrap',
                          paddingLeft:  '0.1em',
                          paddingRight: '0.1em',
                          ...textStyle,
                          ...cellAlign,
                        }}
                      >
                        {line}
                      </span>
                    )
                  })
                } else {
                  // Sub-maxN row (gN < maxN): flex container spanning full grid width.
                  // Equal-width flex items so the gap falls at the grid center = screen center.
                  // LTR: natural order; RTL: reversed so item[0] appears rightmost.
                  const displayLines = dir === 'rtl' ? [...group].reverse() : group
                  items.push(
                    <div
                      key={`${lang}-${gridRow}-flex`}
                      style={{
                        gridColumn: `1 / ${maxN + 1}`,
                        gridRow,
                        display: 'flex',
                        gap: '2em',
                      }}
                    >
                      {displayLines.map((line, physIdx) => {
                        const isMiddle = physIdx !== 0 && physIdx !== gN - 1
                        const flexAlign: React.CSSProperties = isMiddle
                          ? { textAlign: 'center' }
                          : physIdx === 0
                            ? { textAlign: 'right' }
                            : { textAlign: 'left' }
                        return (
                          <div
                            key={physIdx}
                            lang={lang}
                            dir={dir}
                            style={{
                              flex: 1,
                              whiteSpace: 'nowrap',
                              paddingLeft:  '0.1em',
                              paddingRight: '0.1em',
                              ...textStyle,
                              ...flexAlign,
                            }}
                          >
                            {line}
                          </div>
                        )
                      })}
                    </div>
                  )
                }
                gridRow++
              })
            })

            return (
              <div ref={rowsContainerRef} className="flex-1 flex flex-col items-center justify-center overflow-hidden py-4">
                <div ref={rowsGroupRef} className="w-full max-w-[1400px]">
                  <div style={{
                    display: 'grid',
                    gridTemplateColumns: `repeat(${maxN}, max-content)`,
                    columnGap: '2em',
                    rowGap:    '0.15em',
                    justifyContent: 'center',
                  }}>
                    {items}
                  </div>
                </div>
              </div>
            )
          })()}

        </div>
      </div>
    </div>
  )
}
