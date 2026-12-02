import React, { useEffect } from 'react';
import { Bookmark, Heart, X } from 'lucide-react';
import { ExhibitItem, WhiteboardNode } from '../types/exhibition';
import { VideoPlayer } from './VideoPlayer';
import { InteractiveWhiteboardViewer } from './WhiteboardPreview';
import { FigmaWhiteboardModal } from './FigmaWhiteboardModal';

interface ExhibitModalProps {
  exhibit: ExhibitItem;
  applauseCount: number;
  hasApplauded: boolean;
  isBookmarked: boolean;
  whiteboardNodes: WhiteboardNode[];
  onClose: () => void;
  onToggleApplause: (exhibitId: string) => void;
  onToggleBookmark: (exhibitId: string) => void;
  onAddStickyNote: (exhibitId: string, title: string, body: string, author: string) => void;
}

export const ExhibitModal: React.FC<ExhibitModalProps> = ({
  exhibit,
  applauseCount,
  hasApplauded,
  isBookmarked,
  whiteboardNodes,
  onClose,
  onToggleApplause,
  onToggleBookmark,
  onAddStickyNote,
}) => {
  useEffect(() => {
    if (exhibit.isFigmaBoard) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = originalOverflow;
    };
  }, [onClose, exhibit.isFigmaBoard]);

  if (exhibit.isFigmaBoard) {
    return (
      <FigmaWhiteboardModal
        exhibit={exhibit}
        inspiredCount={applauseCount}
        hasInspired={hasApplauded}
        onClose={onClose}
        onToggleInspired={onToggleApplause}
      />
    );
  }

  const isVideo = exhibit.category === 'video';
  const categoryLabel = isVideo ? '自拍影片成果' : '數位電子白板成果';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-exhibit-title"
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/55 backdrop-blur-xs sm:items-center sm:p-6"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex h-[94vh] w-full max-w-4xl flex-col overflow-hidden rounded-t-2xl border border-stone-200 bg-[#F8F6F1] shadow-2xl sm:h-auto sm:max-h-[90vh] sm:rounded-2xl">
        {/* Sticky Modal Top Bar */}
        <div className="flex items-center justify-between gap-4 border-b border-stone-200 bg-white px-4 py-3.5 sm:px-6">
          <div className="min-w-0">
            <p className="text-xs text-[#78716C] truncate">
              <span className="font-semibold text-[#0F5E59] tabular-nums">
                {exhibit.accessionCode}
              </span>
              <span className="mx-1.5">·</span>
              <span>{categoryLabel}</span>
              <span className="mx-1.5">·</span>
              <span>{exhibit.teamName}</span>
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="關閉成果檢視視窗"
            className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg text-[#57534E] transition-colors hover:bg-stone-100 hover:text-[#1C1917]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-8 sm:py-8 space-y-8">
          {/* Header Block */}
          <div>
            <h2
              id="modal-exhibit-title"
              className="font-serif text-2xl font-bold leading-snug text-[#1C1917] sm:text-3xl"
            >
              {exhibit.title}
            </h2>
            <p className="mt-2 text-sm text-[#57534E] sm:text-base">{exhibit.subtitle}</p>

            {/* Unboxed Metadata Definition Row */}
            <dl className="mt-5 grid grid-cols-1 gap-3 border-y border-stone-200 py-4 text-xs sm:grid-cols-3">
              <div>
                <dt className="text-[#78716C]">共讀書目與作者</dt>
                <dd className="mt-1 font-medium text-[#1C1917]">
                  {exhibit.bookTitle}（{exhibit.bookAuthor}）
                </dd>
              </div>
              <div>
                <dt className="text-[#78716C]">讀書會團隊</dt>
                <dd className="mt-1 font-medium text-[#1C1917]">
                  {exhibit.department} · {exhibit.members.join('、')}
                </dd>
              </div>
              <div>
                <dt className="text-[#78716C]">策展發布日期</dt>
                <dd className="mt-1 font-medium text-[#1C1917] tabular-nums">
                  {exhibit.publishedDate}
                </dd>
              </div>
            </dl>
          </div>

          {/* Primary Media / Interactive Canvas */}
          {isVideo ? (
            <VideoPlayer
              title={exhibit.title}
              thumbnail={exhibit.thumbnail}
              durationSeconds={exhibit.durationSeconds ?? 300}
              durationLabel={exhibit.durationLabel ?? '16:9 影片成果'}
              youtubeEmbedUrl={exhibit.youtubeEmbedUrl}
              chapters={exhibit.chapters}
            />
          ) : (
            <InteractiveWhiteboardViewer
              nodes={whiteboardNodes}
              onAddStickyNote={(title, body, author) =>
                onAddStickyNote(exhibit.id, title, body, author)
              }
            />
          )}

          {/* Proposal Breakdown or Verbatim Team Reflections */}
          {exhibit.verbatimReflections?.length ? (
            <div className="rounded-xl border border-stone-200 bg-white p-5 sm:p-6 space-y-5">
              <div>
                <h3 className="font-serif text-lg font-bold text-[#1C1917]">組員心得分享</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#57534E]">
                  {exhibit.readingThemeVerbatim ?? exhibit.summary}
                </p>
              </div>
              <div className="grid grid-cols-1 gap-4 border-t border-stone-200 pt-5 md:grid-cols-2">
                {exhibit.verbatimReflections.map((entry, idx) => (
                  <div
                    key={idx}
                    className="rounded-lg border border-stone-200/80 bg-[#FAF8F4]/70 p-4 text-sm leading-[1.8] text-[#292524] whitespace-pre-line"
                  >
                    {entry}
                  </div>
                ))}
              </div>
            </div>
          ) : (
            <div className="rounded-xl border border-stone-200 bg-white p-5 sm:p-6 space-y-5">
              <div>
                <h3 className="font-serif text-lg font-bold text-[#1C1917]">閱讀提案核心脈絡</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#44403C]">{exhibit.summary}</p>
              </div>

              <div className="grid grid-cols-1 gap-5 border-t border-stone-200 pt-5 md:grid-cols-3">
                <div>
                  <p className="text-xs font-semibold text-[#9A3412]">01. 現場提問</p>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#44403C]">
                    {exhibit.problemStatement}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-[#0F5E59]">02. 落地行動提案</p>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#44403C]">
                    {exhibit.proposalAction}
                  </p>
                </div>
                <div>
                  <p className="text-xs font-semibold text-[#1C1917]">03. 實踐觀察成效</p>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#44403C]">
                    {exhibit.expectedImpact}
                  </p>
                </div>
              </div>

              <blockquote className="border-t border-stone-200 pt-4 font-serif text-base italic text-[#292524]">
                「{exhibit.featuredQuote}」
              </blockquote>
            </div>
          )}

          {/* Reaction Bar */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-y border-stone-200 py-4">
            <p className="text-sm font-medium text-[#1C1917]">
              這份閱讀提案帶給你新的靈感嗎？
            </p>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={() => onToggleApplause(exhibit.id)}
                aria-pressed={hasApplauded}
                className={`inline-flex min-h-[44px] items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium transition-colors duration-150 ${
                  hasApplauded
                    ? 'border-[#0F5E59] bg-[#0F5E59] text-white'
                    : 'border-stone-300 bg-white text-[#1C1917] hover:bg-stone-50'
                }`}
              >
                <Heart className={`h-4 w-4 ${hasApplauded ? 'fill-current' : ''}`} />
                <span>共鳴鼓掌</span>
                <span className="tabular-nums">({applauseCount})</span>
              </button>

              <button
                type="button"
                onClick={() => onToggleBookmark(exhibit.id)}
                aria-pressed={isBookmarked}
                className={`inline-flex min-h-[44px] items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium transition-colors duration-150 ${
                  isBookmarked
                    ? 'border-amber-600 bg-amber-50 text-amber-800'
                    : 'border-stone-300 bg-white text-[#1C1917] hover:bg-stone-50'
                }`}
              >
                <Bookmark className={`h-4 w-4 ${isBookmarked ? 'fill-current' : ''}`} />
                <span>{isBookmarked ? '已收藏靈感' : '收藏提案'}</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
