import React, { useState } from 'react';
import { Plus, ZoomIn, ZoomOut, StickyNote } from 'lucide-react';
import { WhiteboardLayer, WhiteboardNode } from '../types/exhibition';

const LAYER_META: Record<
  WhiteboardLayer,
  { label: string; surfaceClass: string; accentText: string; borderClass: string }
> = {
  question: {
    label: '問題意識',
    surfaceClass: 'bg-[#FAF7F2]',
    accentText: 'text-[#9A3412]',
    borderClass: 'border-stone-300',
  },
  insight: {
    label: '書中洞見',
    surfaceClass: 'bg-white',
    accentText: 'text-[#0F5E59]',
    borderClass: 'border-stone-200',
  },
  proposal: {
    label: '行動提案',
    surfaceClass: 'bg-[#F0F7F6]',
    accentText: 'text-[#0F5E59]',
    borderClass: 'border-[#0F5E59]/30',
  },
  sticky: {
    label: '跨組便利貼',
    surfaceClass: 'bg-[#FEFCE8]',
    accentText: 'text-[#854D0E]',
    borderClass: 'border-amber-200',
  },
};

export const WhiteboardCardThumbnail: React.FC<{
  nodes: WhiteboardNode[];
  title: string;
}> = ({ nodes, title }) => {
  const cols = [0, 1, 2, 3].map((colIdx) => nodes.filter((n) => n.column === colIdx));

  return (
    <div
      aria-label={`${title} 數位電子白板預覽`}
      className="relative h-full w-full overflow-hidden bg-[#F7F5F0] p-3.5 select-none"
      style={{
        backgroundImage: 'radial-gradient(circle, rgba(28, 25, 23, 0.1) 1px, transparent 1px)',
        backgroundSize: '14px 14px',
      }}
    >
      <div className="mb-2 flex items-center justify-between text-[10px] font-medium text-[#78716C]">
        <span>電子白板工作區</span>
        <span className="tabular-nums">{nodes.length} 個節點</span>
      </div>

      <div className="grid h-[calc(100%-22px)] grid-cols-4 gap-1.5">
        {cols.map((colNodes, colIdx) => {
          const layerKey: WhiteboardLayer =
            colIdx === 0 ? 'question' : colIdx === 1 ? 'insight' : colIdx === 2 ? 'proposal' : 'sticky';
          const meta = LAYER_META[layerKey];

          return (
            <div key={colIdx} className="flex flex-col gap-1.5 overflow-hidden">
              <div className={`truncate text-[9px] font-medium ${meta.accentText}`}>
                {meta.label}
              </div>
              {colNodes.slice(0, 2).map((node) => (
                <div
                  key={node.id}
                  className={`rounded border ${meta.borderClass} ${meta.surfaceClass} p-1.5 shadow-[0_1px_2px_rgba(0,0,0,0.03)]`}
                >
                  <p className="line-clamp-2 text-[9px] font-semibold leading-tight text-[#1C1917]">
                    {node.title}
                  </p>
                  <p className="mt-1 line-clamp-2 text-[8px] leading-snug text-[#57534E]">
                    {node.body}
                  </p>
                </div>
              ))}
            </div>
          );
        })}
      </div>
    </div>
  );
};

interface InteractiveWhiteboardViewerProps {
  nodes: WhiteboardNode[];
  onAddStickyNote: (title: string, body: string, author: string) => void;
}

export const InteractiveWhiteboardViewer: React.FC<InteractiveWhiteboardViewerProps> = ({
  nodes,
  onAddStickyNote,
}) => {
  const [activeLayer, setActiveLayer] = useState<'all' | WhiteboardLayer>('all');
  const [selectedNodeId, setSelectedNodeId] = useState<string>(nodes[0]?.id ?? '');
  const [zoom, setZoom] = useState<number>(100);
  const [showStickyComposer, setShowStickyComposer] = useState(false);
  const [stickyAuthor, setStickyAuthor] = useState('');
  const [stickyTitle, setStickyTitle] = useState('');
  const [stickyBody, setStickyBody] = useState('');

  const selectedNode = nodes.find((n) => n.id === selectedNodeId) ?? nodes[0];

  const columns: { index: number; layer: WhiteboardLayer; heading: string }[] = [
    { index: 0, layer: 'question', heading: '01. 問題意識' },
    { index: 1, layer: 'insight', heading: '02. 書中洞見' },
    { index: 2, layer: 'proposal', heading: '03. 行動提案' },
    { index: 3, layer: 'sticky', heading: '04. 跨組便利貼' },
  ];

  const handleSubmitSticky = (e: React.FormEvent) => {
    e.preventDefault();
    if (!stickyBody.trim()) return;
    onAddStickyNote(
      stickyTitle.trim() || '觀展回饋便利貼',
      stickyBody.trim(),
      stickyAuthor.trim() || 'Moxa 夥伴'
    );
    setStickyTitle('');
    setStickyBody('');
    setShowStickyComposer(false);
  };

  return (
    <div className="overflow-hidden rounded-xl border border-stone-200 bg-[#F7F5F0]">
      {/* Whiteboard Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-200 bg-white px-4 py-3">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {(
            [
              { id: 'all', label: '全部圖層' },
              { id: 'question', label: '問題意識' },
              { id: 'insight', label: '書中洞見' },
              { id: 'proposal', label: '行動提案' },
              { id: 'sticky', label: '便利貼' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveLayer(tab.id)}
              className={`min-h-[36px] rounded-md px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors duration-150 ${
                activeLayer === tab.id
                  ? 'bg-[#0F5E59] text-white'
                  : 'bg-stone-100 text-[#57534E] hover:bg-stone-200/70 hover:text-[#1C1917]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <div className="hidden sm:flex items-center rounded-md border border-stone-200 bg-stone-50">
            <button
              type="button"
              onClick={() => setZoom((z) => Math.max(85, z - 15))}
              aria-label="縮小白板"
              className="flex h-8 w-8 items-center justify-center text-[#57534E] hover:text-[#1C1917]"
            >
              <ZoomOut className="h-3.5 w-3.5" />
            </button>
            <span className="px-2 text-xs font-medium text-[#1C1917] tabular-nums">{zoom}%</span>
            <button
              type="button"
              onClick={() => setZoom((z) => Math.min(115, z + 15))}
              aria-label="放大白板"
              className="flex h-8 w-8 items-center justify-center text-[#57534E] hover:text-[#1C1917]"
            >
              <ZoomIn className="h-3.5 w-3.5" />
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowStickyComposer((prev) => !prev)}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-md border border-[#0F5E59] bg-white px-3 py-1.5 text-xs font-medium text-[#0F5E59] whitespace-nowrap shrink-0 transition-colors hover:bg-[#0F5E59]/5"
          >
            <Plus className="h-3.5 w-3.5" />
            <span>貼上便利貼</span>
          </button>
        </div>
      </div>

      {/* Inline Sticky Note Composer */}
      {showStickyComposer && (
        <form
          onSubmit={handleSubmitSticky}
          className="border-b border-amber-200 bg-[#FEFCE8] p-4 space-y-3"
        >
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#854D0E]">
              <StickyNote className="h-4 w-4" />
              新增一張共創便利貼到此電子白板
            </span>
            <button
              type="button"
              onClick={() => setShowStickyComposer(false)}
              className="text-xs text-[#78716C] hover:text-[#1C1917]"
            >
              取消
            </button>
          </div>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            <input
              type="text"
              value={stickyAuthor}
              onChange={(e) => setStickyAuthor(e.target.value)}
              placeholder="您的姓名 / 部門（例如：王小明 · 雲端組）"
              className="min-h-[40px] rounded-md border border-amber-200 bg-white px-3 text-sm text-[#1C1917] placeholder:text-[#A8A29E] focus:border-[#0F5E59] focus:outline-none"
            />
            <input
              type="text"
              value={stickyTitle}
              onChange={(e) => setStickyTitle(e.target.value)}
              placeholder="便利貼標題（選填）"
              className="min-h-[40px] rounded-md border border-amber-200 bg-white px-3 text-sm text-[#1C1917] placeholder:text-[#A8A29E] focus:border-[#0F5E59] focus:outline-none"
            />
          </div>
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              type="text"
              required
              value={stickyBody}
              onChange={(e) => setStickyBody(e.target.value)}
              placeholder="寫下你從這張白板獲得的靈感、提問或想嘗試的延伸作法..."
              className="min-h-[40px] flex-1 rounded-md border border-amber-200 bg-white px-3 text-sm text-[#1C1917] placeholder:text-[#A8A29E] focus:border-[#0F5E59] focus:outline-none"
            />
            <button
              type="submit"
              className="min-h-[40px] rounded-md bg-[#0F5E59] px-4 py-2 text-xs font-medium text-white whitespace-nowrap shrink-0 hover:bg-[#0B4A46]"
            >
              貼上白板
            </button>
          </div>
        </form>
      )}

      {/* Interactive Dotted Canvas */}
      <div
        className="overflow-x-auto p-4 sm:p-6"
        style={{
          backgroundImage: 'radial-gradient(circle, rgba(28, 25, 23, 0.12) 1px, transparent 1px)',
          backgroundSize: '20px 20px',
        }}
      >
        <div
          className="grid min-w-[740px] grid-cols-4 gap-4 transition-transform duration-150 origin-top-left"
          style={{
            transform: `scale(${zoom / 100})`,
            width: zoom < 100 ? `${10000 / zoom}%` : '100%',
          }}
        >
          {columns.map((col) => {
            const colNodes = nodes.filter((n) => n.column === col.index);
            const isDimmed = activeLayer !== 'all' && activeLayer !== col.layer;
            const meta = LAYER_META[col.layer];

            return (
              <div
                key={col.index}
                className={`flex flex-col gap-3 transition-opacity duration-150 ${
                  isDimmed ? 'opacity-30' : 'opacity-100'
                }`}
              >
                <div className="border-b border-stone-300/80 pb-2">
                  <span className={`text-xs font-semibold ${meta.accentText}`}>{col.heading}</span>
                </div>

                {colNodes.map((node) => {
                  const isSelected = selectedNode?.id === node.id;
                  return (
                    <button
                      key={node.id}
                      type="button"
                      onClick={() => setSelectedNodeId(node.id)}
                      className={`w-full rounded-lg border p-3.5 text-left transition-all duration-150 ${
                        meta.surfaceClass
                      } ${
                        isSelected
                          ? 'border-[#0F5E59] ring-2 ring-[#0F5E59]/20'
                          : `${meta.borderClass} hover:border-stone-400`
                      }`}
                    >
                      <p className="text-xs font-semibold leading-snug text-[#1C1917]">
                        {node.title}
                      </p>
                      <p className="mt-1.5 text-xs leading-relaxed text-[#57534E]">{node.body}</p>
                      <p className="mt-2.5 text-[11px] text-[#78716C]">記錄：{node.author}</p>
                    </button>
                  );
                })}
              </div>
            );
          })}
        </div>
      </div>

      {/* Selected Node Detail Bar */}
      {selectedNode && (
        <div className="border-t border-stone-200 bg-white px-4 py-3 text-xs text-[#57534E] flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="font-semibold text-[#1C1917]">
              已選取節點：{selectedNode.title}
            </span>
            <span className="mx-2 text-stone-300">|</span>
            <span>{selectedNode.body}</span>
          </div>
          <span className="text-[11px] text-[#78716C] shrink-0">記錄者：{selectedNode.author}</span>
        </div>
      )}
    </div>
  );
};
