import React, { useState } from 'react';
import { ArrowUpRight, Bookmark, Heart, Play } from 'lucide-react';
import { ExhibitItem } from '../types/exhibition';
import { WhiteboardCardThumbnail } from './WhiteboardPreview';

interface ExhibitCardProps {
  exhibit: ExhibitItem;
  applauseCount: number;
  hasApplauded: boolean;
  isBookmarked: boolean;
  onSelect: (exhibitId: string) => void;
  onToggleApplause: (exhibitId: string) => void;
  onToggleBookmark: (exhibitId: string) => void;
}

export const ExhibitCard: React.FC<ExhibitCardProps> = ({
  exhibit,
  applauseCount,
  hasApplauded,
  isBookmarked,
  onSelect,
  onToggleApplause,
  onToggleBookmark,
}) => {
  const [imgError, setImgError] = useState(false);

  const isVideo = exhibit.category === 'video';
  const isFigmaBoard = Boolean(exhibit.isFigmaBoard);
  const categoryLabel = isVideo ? '自拍影片' : isFigmaBoard ? '互動電子白板' : '數位電子白板';
  const formatMetric = isVideo
    ? exhibit.durationLabel ?? '05:00'
    : isFigmaBoard
      ? 'Figma 全景畫布'
      : `${exhibit.whiteboardNodes?.length ?? 8} 個節點`;

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-stone-200 bg-white transition-all duration-200 hover:-translate-y-0.5 hover:border-stone-300">
      {/* Visual Preview Area */}
      <button
        type="button"
        onClick={() => onSelect(exhibit.id)}
        className="relative aspect-[4/3] w-full overflow-hidden border-b border-stone-200 bg-[#EFECE6] text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F5E59]"
      >
        {isVideo ? (
          <>
            {!imgError ? (
              <img
                src={exhibit.thumbnail}
                alt={`${exhibit.title} 自拍影片縮圖`}
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-[#EFECE6] to-[#E2DDD3] p-6 text-center">
                <p className="font-serif text-sm font-medium text-[#1C1917]">{exhibit.title}</p>
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 flex items-center justify-between p-3.5 text-white">
              <span className="inline-flex items-center gap-1.5 text-xs font-medium">
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-white/95 text-[#1C1917]">
                  <Play className="ml-0.5 h-3.5 w-3.5 fill-current" />
                </span>
                <span>觀看影片提案</span>
              </span>
              <span className="text-xs font-medium tabular-nums text-white/90">
                {exhibit.durationLabel}
              </span>
            </div>
          </>
        ) : isFigmaBoard ? (
          <>
            {!imgError ? (
              <img
                src={exhibit.thumbnail}
                alt={`${exhibit.title} 白板全景預覽圖`}
                referrerPolicy="no-referrer"
                onError={() => setImgError(true)}
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center bg-[#F7F5F0] p-6 text-center">
                <p className="font-serif text-sm font-medium text-[#1C1917]">{exhibit.title}</p>
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/15 to-transparent" />
            <div className="absolute left-3 top-3">
              <span className="inline-block rounded-md bg-[#1C1917]/88 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-xs">
                互動電子白板
              </span>
            </div>
            <div className="absolute inset-x-0 bottom-0 flex items-center justify-between p-3.5 text-white">
              <span className="text-xs font-medium">開啟全螢幕 Figma 畫布</span>
              <span className="text-xs text-white/90">可拖曳縮放</span>
            </div>
          </>
        ) : (
          <div className="h-full w-full transition-transform duration-300 group-hover:scale-[1.015]">
            <WhiteboardCardThumbnail
              nodes={exhibit.whiteboardNodes ?? []}
              title={exhibit.title}
            />
          </div>
        )}
      </button>

      {/* Card Body */}
      <div className="flex flex-1 flex-col p-5">
        {/* Clean Unboxed Metadata */}
        <div className="flex items-center gap-2 text-xs text-[#78716C]">
          <span className="font-medium text-[#0F5E59] tabular-nums">{exhibit.accessionCode}</span>
          <span aria-hidden="true">·</span>
          <span className="font-medium text-[#57534E]">{categoryLabel}</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">{formatMetric}</span>
        </div>

        <h3 className="mt-2.5 font-serif text-lg font-bold leading-snug text-[#1C1917] group-hover:text-[#0F5E59] transition-colors">
          <button
            type="button"
            onClick={() => onSelect(exhibit.id)}
            className="text-left focus-visible:outline-2 focus-visible:outline-[#0F5E59]"
          >
            {exhibit.title}
          </button>
        </h3>

        <p className="mt-1.5 text-xs font-medium text-[#57534E] truncate">
          共讀書目：{exhibit.bookTitle}
        </p>

        <p className="mt-3 line-clamp-2 text-sm leading-relaxed text-[#57534E]">
          {exhibit.summary}
        </p>

        {/* Team & Department */}
        <div className="mt-4 pt-3.5 border-t border-stone-100 text-xs text-[#78716C] flex items-center justify-between gap-2">
          <span className="truncate">
            {exhibit.teamName} · {exhibit.department}
          </span>
        </div>

        {/* Interactive Actions Footer */}
        <div className="mt-3 flex items-center justify-between gap-2 pt-2">
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => onToggleApplause(exhibit.id)}
              aria-pressed={hasApplauded}
              aria-label={`給予「${exhibit.title}」共鳴鼓掌`}
              className={`inline-flex min-h-[40px] items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium transition-colors duration-150 ${
                hasApplauded
                  ? 'bg-[#0F5E59]/10 text-[#0F5E59]'
                  : 'text-[#57534E] hover:bg-stone-100 hover:text-[#1C1917]'
              }`}
            >
              <Heart className={`h-4 w-4 ${hasApplauded ? 'fill-current' : ''}`} />
              <span className="tabular-nums">{applauseCount}</span>
            </button>

            <button
              type="button"
              onClick={() => onToggleBookmark(exhibit.id)}
              aria-pressed={isBookmarked}
              aria-label={isBookmarked ? '取消收藏靈感' : '收藏這份提案'}
              className={`inline-flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg transition-colors duration-150 ${
                isBookmarked
                  ? 'bg-amber-50 text-amber-700'
                  : 'text-[#78716C] hover:bg-stone-100 hover:text-[#1C1917]'
              }`}
            >
              <Bookmark className={`h-4 w-4 ${isBookmarked ? 'fill-current' : ''}`} />
            </button>
          </div>

          <button
            type="button"
            onClick={() => onSelect(exhibit.id)}
            className="inline-flex min-h-[40px] items-center gap-1 rounded-lg px-3 py-1.5 text-xs font-semibold text-[#0F5E59] whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#0F5E59]/8"
          >
            <span>檢視成果</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </article>
  );
};
