import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowUpRight,
  Compass,
  Lightbulb,
  Move,
  RotateCcw,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { ExhibitItem } from '../types/exhibition';

interface FigmaWhiteboardModalProps {
  exhibit: ExhibitItem;
  inspiredCount: number;
  hasInspired: boolean;
  onClose: () => void;
  onToggleInspired: (exhibitId: string) => void;
}

export const FigmaWhiteboardModal: React.FC<FigmaWhiteboardModalProps> = ({
  exhibit,
  inspiredCount,
  hasInspired,
  onClose,
  onToggleInspired,
}) => {
  const hasFigmaEmbed = Boolean(exhibit.figmaEmbedUrl);
  const hasBoardImage = Boolean(exhibit.boardImageUrl);

  const [viewMode, setViewMode] = useState<'image' | 'figma'>(
    hasBoardImage ? 'image' : 'figma'
  );
  const [iframeLoaded, setIframeLoaded] = useState(false);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const dragStartRef = useRef<{ x: number; y: number; panX: number; panY: number } | null>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const timer = window.setTimeout(() => {
      setIframeLoaded(true);
    }, 5500);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = originalOverflow;
      window.clearTimeout(timer);
    };
  }, [onClose]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (viewMode !== 'image') return;
    setIsDragging(true);
    dragStartRef.current = {
      x: e.clientX,
      y: e.clientY,
      panX: pan.x,
      panY: pan.y,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || !dragStartRef.current) return;
    const dx = e.clientX - dragStartRef.current.x;
    const dy = e.clientY - dragStartRef.current.y;
    setPan({
      x: dragStartRef.current.panX + dx,
      y: dragStartRef.current.panY + dy,
    });
  };

  const handlePointerUp = () => {
    setIsDragging(false);
    dragStartRef.current = null;
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (viewMode !== 'image') return;
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.2 : -0.2;
    setZoom((prev) => Math.min(2.8, Math.max(0.8, Number((prev + delta).toFixed(2)))));
  };

  const handleResetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="figma-modal-title"
      className="fixed inset-0 z-50 flex flex-col bg-[#F8F6F1]"
    >
      {/* Top Bar */}
      <header className="flex h-14 shrink-0 items-center justify-between gap-3 border-b border-stone-200 bg-white px-4 sm:px-6">
        <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
          <span className="text-xs font-semibold text-[#0F5E59] tabular-nums shrink-0">
            {exhibit.accessionCode}
          </span>
          <span className="text-stone-300 shrink-0" aria-hidden="true">
            ·
          </span>
          <span className="hidden sm:inline text-xs font-medium text-[#57534E] whitespace-nowrap shrink-0">
            互動電子白板
          </span>
          <span className="hidden sm:inline text-stone-300 shrink-0" aria-hidden="true">
            ·
          </span>
          <h2
            id="figma-modal-title"
            className="truncate font-serif text-sm font-bold text-[#1C1917] sm:text-base"
          >
            {exhibit.title}
          </h2>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {hasFigmaEmbed && hasBoardImage && (
            <div className="hidden md:flex items-center rounded-lg border border-stone-200 bg-stone-50 p-0.5">
              <button
                type="button"
                onClick={() => setViewMode('image')}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                  viewMode === 'image' ? 'bg-white text-[#1C1917] shadow-xs' : 'text-[#57534E]'
                }`}
              >
                白板截圖縮放
              </button>
              <button
                type="button"
                onClick={() => setViewMode('figma')}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                  viewMode === 'figma' ? 'bg-white text-[#1C1917] shadow-xs' : 'text-[#57534E]'
                }`}
              >
                Figma 畫布
              </button>
            </div>
          )}

          {exhibit.figmaUrl ? (
            <a
              href={exhibit.figmaUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-lg bg-[#0F5E59] px-3.5 py-2 text-xs font-medium text-white whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#0B4A46] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0F5E59]"
            >
              <span>↗ 開啟 Figma 原檔分頁</span>
            </a>
          ) : (
            <div className="hidden sm:flex items-center gap-1 rounded-lg border border-stone-200 bg-stone-50 px-1.5 py-1">
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(0.8, Number((z - 0.25).toFixed(2))))}
                aria-label="縮小白板"
                className="flex h-7 w-7 items-center justify-center rounded text-[#57534E] hover:bg-white hover:text-[#1C1917]"
              >
                <ZoomOut className="h-3.5 w-3.5" />
              </button>
              <span className="min-w-[44px] text-center text-xs font-medium text-[#1C1917] tabular-nums">
                {Math.round(zoom * 100)}%
              </span>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(2.8, Number((z + 0.25).toFixed(2))))}
                aria-label="放大白板"
                className="flex h-7 w-7 items-center justify-center rounded text-[#57534E] hover:bg-white hover:text-[#1C1917]"
              >
                <ZoomIn className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={handleResetView}
                aria-label="重設縮放與位置"
                className="flex h-7 w-7 items-center justify-center rounded text-[#57534E] hover:bg-white hover:text-[#1C1917]"
              >
                <RotateCcw className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={onClose}
            aria-label="關閉全螢幕檢視視窗"
            className="flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg border border-stone-200 bg-white text-[#57534E] transition-colors hover:bg-stone-100 hover:text-[#1C1917]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
      </header>

      {/* Main Split Workspace: Center Canvas + Right Sidebar */}
      <div className="flex flex-1 flex-col overflow-y-auto lg:flex-row lg:overflow-hidden">
        {/* Center Interactive Canvas */}
        <div
          className="relative flex min-h-[380px] flex-1 flex-col border-b border-stone-200 bg-[#F3F1EC] sm:min-h-[500px] lg:min-h-0 lg:border-b-0 lg:border-r"
          style={{
            backgroundImage: 'radial-gradient(circle, rgba(28, 25, 23, 0.1) 1px, transparent 1px)',
            backgroundSize: '20px 20px',
          }}
        >
          {viewMode === 'image' && exhibit.boardImageUrl ? (
            <>
              <div
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                onWheel={handleWheel}
                className={`relative flex flex-1 items-center justify-center overflow-hidden p-4 select-none touch-none ${
                  isDragging ? 'cursor-grabbing' : 'cursor-grab'
                }`}
              >
                <img
                  src={exhibit.boardImageUrl}
                  alt={`${exhibit.teamName} 完整白板截圖`}
                  referrerPolicy="no-referrer"
                  draggable={false}
                  style={{
                    transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
                  }}
                  className="max-h-full max-w-full rounded-lg border border-stone-200 bg-white shadow-sm transition-transform duration-75 will-change-transform"
                />

                {/* Mobile Floating Zoom Pill */}
                <div className="absolute bottom-3 right-3 flex sm:hidden items-center gap-1 rounded-lg border border-stone-200 bg-white/95 p-1 shadow-sm">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setZoom((z) => Math.max(0.8, Number((z - 0.3).toFixed(2))));
                    }}
                    aria-label="縮小"
                    className="flex h-8 w-8 items-center justify-center rounded text-[#1C1917]"
                  >
                    <ZoomOut className="h-4 w-4" />
                  </button>
                  <span className="px-1.5 text-xs font-medium tabular-nums">
                    {Math.round(zoom * 100)}%
                  </span>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setZoom((z) => Math.min(2.8, Number((z + 0.3).toFixed(2))));
                    }}
                    aria-label="放大"
                    className="flex h-8 w-8 items-center justify-center rounded text-[#1C1917]"
                  >
                    <ZoomIn className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleResetView();
                    }}
                    aria-label="重設"
                    className="flex h-8 w-8 items-center justify-center rounded text-[#57534E]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-stone-200 bg-white/95 px-4 py-2 text-[11px] text-[#57534E]">
                <span>可直接按住拖曳移動、滾輪或右上方按鈕放大檢視各張便利貼文字</span>
                <span className="tabular-nums text-[#0F5E59] font-medium">
                  目前縮放 {Math.round(zoom * 100)}%
                </span>
              </div>
            </>
          ) : (
            <>
              {/* Elegant Loading Overlay */}
              <div
                aria-hidden={iframeLoaded}
                className={`absolute inset-0 z-10 flex flex-col items-center justify-center bg-[#F6F4EE]/95 px-6 text-center transition-opacity duration-500 ${
                  iframeLoaded ? 'pointer-events-none opacity-0' : 'opacity-100'
                }`}
              >
                <div className="relative flex h-14 w-14 items-center justify-center">
                  <div className="absolute inset-0 rounded-full border-2 border-stone-200" />
                  <div className="absolute inset-0 animate-spin rounded-full border-2 border-transparent border-t-[#0F5E59]" />
                  <Move className="h-5 w-5 text-[#0F5E59]" />
                </div>

                <p className="mt-5 font-serif text-base font-bold text-[#1C1917]">
                  正在載入 Figma 互動電子白板
                </p>
                <p className="mt-1.5 max-w-sm text-xs leading-relaxed text-[#57534E]">
                  畫布就緒後，無需登入即可直接拖曳移動與縮放檢視各分區筆記。
                </p>

                <div className="mt-6 grid w-full max-w-md grid-cols-3 gap-3 opacity-65">
                  <div className="h-16 animate-pulse rounded-lg border border-stone-200 bg-white" />
                  <div className="h-16 animate-pulse rounded-lg border border-stone-200 bg-white delay-75" />
                  <div className="h-16 animate-pulse rounded-lg border border-stone-200 bg-white delay-150" />
                </div>
              </div>

              <iframe
                src={exhibit.figmaEmbedUrl}
                title={`${exhibit.title} Figma 互動電子白板`}
                allowFullScreen
                onLoad={() => setIframeLoaded(true)}
                className="h-full min-h-[360px] w-full flex-1 border-0 sm:min-h-[480px] lg:min-h-0"
              />

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-stone-200 bg-white/95 px-4 py-2 text-[11px] text-[#57534E]">
                <span>支援免登入直接拖曳畫布與滾輪縮放（手機版可點擊右上方按鈕於原檔分頁全螢幕檢視）</span>
                {exhibit.figmaUrl && (
                  <a
                    href={exhibit.figmaUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-medium text-[#0F5E59] hover:underline shrink-0"
                  >
                    <span>於 Figma 開啟</span>
                    <ArrowUpRight className="h-3 w-3" />
                  </a>
                )}
              </div>
            </>
          )}
        </div>

        {/* Right Sidebar: Navigation Guide & Inspiring Interactive Comments */}
        <aside className="flex w-full shrink-0 flex-col bg-white lg:w-[390px] lg:overflow-y-auto xl:w-[420px]">
          <div className="space-y-6 p-5 sm:p-6">
            {/* Exhibit Overview */}
            <div className="border-b border-stone-200 pb-5">
              <p className="text-xs font-medium text-[#0F5E59]">
                組別：{exhibit.teamName}
              </p>
              <p className="mt-1.5 text-sm font-medium text-[#1C1917]">
                共讀書目：{exhibit.bookTitle}
              </p>
              <p className="mt-2.5 text-sm leading-[1.8] text-[#44403C]">
                {exhibit.readingThemeVerbatim ?? exhibit.summary}
              </p>
            </div>

            {/* Whiteboard Navigation Guide */}
            <section aria-label="白板導覽動線說明" className="space-y-3">
              <div className="flex items-center gap-2">
                <Compass className="h-4 w-4 text-[#0F5E59]" />
                <h3 className="font-serif text-base font-bold text-[#1C1917]">
                  白板導覽動線說明
                </h3>
              </div>

              <div className="space-y-2.5">
                {(exhibit.navigationGuide ?? []).map((step) => (
                  <div
                    key={step.id}
                    className="rounded-lg border border-stone-200 bg-[#FAF8F4] p-3.5"
                  >
                    <div className="flex items-center justify-between gap-2 text-[11px]">
                      <span className="font-semibold text-[#0F5E59] tabular-nums">
                        STEP {step.stepNumber}
                      </span>
                      <span className="text-[#78716C]">{step.zoneLabel}</span>
                    </div>
                    <p className="mt-1 text-sm font-semibold text-[#1C1917]">{step.title}</p>
                    <p className="mt-1 text-xs leading-relaxed text-[#57534E]">
                      {step.description}
                    </p>
                  </div>
                ))}
              </div>
            </section>

            {/* Inspiring Reaction Button */}
            <div className="border-t border-stone-200 pt-4">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-sm font-semibold text-[#1C1917]">這面思考白板很有啟發？</p>
                  <p className="mt-0.5 text-xs text-[#78716C]">
                    點擊給予團隊共鳴肯定
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => onToggleInspired(exhibit.id)}
                  aria-pressed={hasInspired}
                  className={`inline-flex min-h-[44px] items-center gap-2 rounded-lg border px-4 py-2 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 ${
                    hasInspired
                      ? 'border-[#0F5E59] bg-[#0F5E59] text-white'
                      : 'border-stone-300 bg-white text-[#1C1917] hover:border-[#0F5E59] hover:text-[#0F5E59]'
                  }`}
                >
                  <Lightbulb className={`h-4 w-4 ${hasInspired ? 'fill-current' : ''}`} />
                  <span>很有啟發</span>
                  <span className="tabular-nums">({inspiredCount})</span>
                </button>
              </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
};
