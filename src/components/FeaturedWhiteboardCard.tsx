import React, { useState } from 'react';
import { ArrowUpRight, Bookmark, Lightbulb, Play, ZoomIn } from 'lucide-react';
import { ExhibitItem } from '../types/exhibition';

interface FeaturedWhiteboardCardProps {
  exhibit: ExhibitItem;
  applauseCount: number;
  hasApplauded: boolean;
  isBookmarked: boolean;
  onSelect: (exhibitId: string) => void;
  onToggleApplause: (exhibitId: string) => void;
  onToggleBookmark: (exhibitId: string) => void;
}

function splitReflectionParts(text: string): {
  mode: 'quote' | 'member' | 'tag' | 'plain';
  heading: string;
  body: string;
} {
  const bracketMatch = text.match(/^(\[[^\]]+\])\s+([\s\S]+)$/);
  if (bracketMatch) {
    return {
      mode: 'tag',
      heading: bracketMatch[1],
      body: bracketMatch[2],
    };
  }

  const firstNewline = text.indexOf('\n');
  if (firstNewline !== -1) {
    const firstLine = text.slice(0, firstNewline);
    if (firstLine.trim().endsWith('：')) {
      return {
        mode: 'member',
        heading: firstLine,
        body: text.slice(firstNewline + 1),
      };
    }
  }

  const closeIdx = text.indexOf('」');
  if (text.startsWith('「') && closeIdx !== -1) {
    return {
      mode: 'quote',
      heading: text.slice(0, closeIdx + 1),
      body: text.slice(closeIdx + 1),
    };
  }

  return { mode: 'plain', heading: '', body: text };
}

export const FeaturedWhiteboardCard: React.FC<FeaturedWhiteboardCardProps> = ({
  exhibit,
  applauseCount,
  hasApplauded,
  isBookmarked,
  onSelect,
  onToggleApplause,
  onToggleBookmark,
}) => {
  const [imgError, setImgError] = useState(false);
  const reflections = exhibit.verbatimReflections ?? [];
  const isVideo = exhibit.category === 'video';
  const headingPrefix = exhibit.headingPrefix ?? '組別';

  return (
    <article className="overflow-hidden rounded-2xl border border-stone-200 bg-white">
      {/* Top Split: Screenshot Preview + Group & Reading Theme */}
      <div className="grid grid-cols-1 lg:grid-cols-12">
        {/* Left: Crisp Uncropped Screenshot Preview */}
        <button
          type="button"
          onClick={() => onSelect(exhibit.id)}
          className="group relative flex min-h-[250px] flex-col justify-center overflow-hidden border-b border-stone-200 bg-[#FAF8F4] p-3 text-left sm:p-4 lg:col-span-7 lg:min-h-[360px] lg:border-b-0 lg:border-r focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F5E59]"
        >
          <div className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-xl border border-stone-200/80 bg-[#1C1917]/5">
            {!imgError ? (
              <img
                src={exhibit.boardImageUrl ?? exhibit.thumbnail}
                alt={`${exhibit.teamName} ${isVideo ? '影片畫面截圖' : '電子白板截圖預覽'}`}
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className={`max-h-[420px] w-full transition-transform duration-300 group-hover:scale-[1.015] ${
                  isVideo ? 'h-full object-cover' : 'bg-white object-contain'
                }`}
              />
            ) : (
              <div className="flex h-64 w-full items-center justify-center p-8 text-center text-sm text-[#57534E]">
                {exhibit.title}
              </div>
            )}

            <div className="absolute left-3 top-3">
              <span className="inline-block rounded-md bg-[#1C1917]/88 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-xs">
                {isVideo ? '自拍影片' : '互動電子白板'}
              </span>
            </div>

            {isVideo && (
              <span className="absolute left-1/2 top-1/2 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white/95 text-[#1C1917] shadow-lg transition-transform duration-200 group-hover:scale-105">
                <Play className="ml-0.5 h-6 w-6 fill-current" />
              </span>
            )}

            <div className="absolute inset-x-0 bottom-0 flex items-center justify-between bg-gradient-to-t from-black/75 via-black/30 to-transparent px-4 py-3 text-white">
              <span className="inline-flex items-center gap-1.5 text-xs font-medium">
                {isVideo ? (
                  <>
                    <Play className="h-3.5 w-3.5 fill-current" />
                    <span>點擊播放自拍影片成果</span>
                  </>
                ) : (
                  <>
                    <ZoomIn className="h-3.5 w-3.5" />
                    <span>點擊進入放大檢視完整白板截圖</span>
                  </>
                )}
              </span>
              <span className="hidden sm:inline text-xs tabular-nums text-white/85">
                {isVideo ? exhibit.durationLabel ?? '08:15' : '四象限導覽 · 縮放檢視'}
              </span>
            </div>
          </div>
        </button>

        {/* Right: Group Intro & Reading Theme (Verbatim) */}
        <div className="flex flex-col justify-between p-5 sm:p-7 lg:col-span-5">
          <div>
            <div className="flex items-center gap-2 text-xs text-[#78716C]">
              <span className="font-semibold text-[#0F5E59] tabular-nums">
                {exhibit.accessionCode}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-medium text-[#57534E]">
                {isVideo ? '自拍影片' : '互動電子白板'}
              </span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">
                {isVideo ? exhibit.durationLabel ?? '08:15' : '白板截圖預覽'}
              </span>
            </div>

            <h3 className="mt-3 font-serif text-2xl font-bold text-[#1C1917] sm:text-[1.65rem]">
              {headingPrefix}：{exhibit.teamName}
            </h3>

            <div className="mt-5 border-t border-stone-200 pt-4">
              <p className="text-xs font-semibold tracking-wide text-[#0F5E59]">
                {isVideo ? '閱讀選書與行動紀錄' : '閱讀主題'}
              </p>
              <p className="mt-2 text-[14.5px] leading-[1.85] text-[#292524]">
                {isVideo ? exhibit.bookTitle : exhibit.readingThemeVerbatim ?? exhibit.summary}
              </p>
              {isVideo && (
                <p className="mt-2.5 text-sm leading-relaxed text-[#57534E]">
                  {exhibit.readingThemeVerbatim ?? exhibit.summary}
                </p>
              )}
            </div>
          </div>

          <div className="mt-6 space-y-4 border-t border-stone-200 pt-5">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => onSelect(exhibit.id)}
                className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-lg bg-[#0F5E59] px-4 py-2.5 text-sm font-medium text-white whitespace-nowrap transition-colors hover:bg-[#0B4A46]"
              >
                <span>{isVideo ? '點進去觀看影片' : '點進去細看白板'}</span>
                <ArrowUpRight className="h-4 w-4" />
              </button>
            </div>

            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => onToggleApplause(exhibit.id)}
                aria-pressed={hasApplauded}
                className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                  hasApplauded
                    ? 'border-[#0F5E59] bg-[#0F5E59]/10 text-[#0F5E59]'
                    : 'border-stone-200 bg-white text-[#57534E] hover:border-stone-300 hover:text-[#1C1917]'
                }`}
              >
                <Lightbulb className={`h-4 w-4 ${hasApplauded ? 'fill-current' : ''}`} />
                <span>很有啟發</span>
                <span className="tabular-nums">({applauseCount})</span>
              </button>

              <button
                type="button"
                onClick={() => onToggleBookmark(exhibit.id)}
                aria-pressed={isBookmarked}
                aria-label={isBookmarked ? '取消收藏靈感' : '收藏這份提案'}
                className={`inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border transition-colors ${
                  isBookmarked
                    ? 'border-amber-300 bg-amber-50 text-amber-700'
                    : 'border-stone-200 bg-white text-[#78716C] hover:border-stone-300 hover:text-[#1C1917]'
                }`}
              >
                <Bookmark className={`h-4 w-4 ${isBookmarked ? 'fill-current' : ''}`} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Editorial Reading Section: Verbatim Reflections (Ultra-Readable Layout) */}
      {reflections.length > 0 && (
        <div className="border-t border-stone-200 bg-[#FAF8F4]/70 p-5 sm:p-7">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h4 className="font-serif text-lg font-bold text-[#1C1917]">心得分享</h4>
            <p className="text-xs text-[#78716C]">
              {exhibit.teamName} 夥伴原始心得紀錄（共 {reflections.length} 則）
            </p>
          </div>

          <div
            className={`mt-4 grid grid-cols-1 gap-4 ${
              reflections.length === 3 ? 'md:grid-cols-3' : 'md:grid-cols-2'
            }`}
          >
            {reflections.map((entry, idx) => {
              const parsed = splitReflectionParts(entry);
              return (
                <div
                  key={idx}
                  className="rounded-xl border border-stone-200/90 bg-white p-4 sm:p-5"
                >
                  <div className="flex items-start gap-3">
                    <span className="mt-0.5 font-sans text-xs font-semibold text-[#0F5E59] tabular-nums shrink-0">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <div className="min-w-0 flex-1 text-[14.5px] leading-[1.85]">
                      {parsed.mode === 'member' || parsed.mode === 'tag' ? (
                        <>
                          <p className="font-serif font-bold text-[#1C1917]">{parsed.heading}</p>
                          <p className="mt-1.5 whitespace-pre-line text-[#44403C]">
                            {parsed.body}
                          </p>
                        </>
                      ) : parsed.mode === 'quote' ? (
                        <>
                          <p className="font-serif font-medium text-[#1C1917]">{parsed.heading}</p>
                          {parsed.body && <p className="mt-2 text-[#44403C]">{parsed.body}</p>}
                        </>
                      ) : (
                        <p className="whitespace-pre-line text-[#292524]">{entry}</p>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </article>
  );
};

