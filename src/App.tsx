import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Search, X } from 'lucide-react';
import { INITIAL_EXHIBITS } from './data/exhibitionData';
import {
  FilterCategory,
  SortOption,
  WhiteboardNode,
} from './types/exhibition';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { ExhibitCard } from './components/ExhibitCard';
import { FeaturedWhiteboardCard } from './components/FeaturedWhiteboardCard';
import { ExhibitModal } from './components/ExhibitModal';

const STORAGE_KEY = 'moxa_reading_exhibition_state_v1';

interface PersistedState {
  applaudedIds: string[];
  bookmarkedIds: string[];
  customNodesByExhibit: Record<string, WhiteboardNode[]>;
}

const DEFAULT_PERSISTED_STATE: PersistedState = {
  applaudedIds: [],
  bookmarkedIds: [],
  customNodesByExhibit: {},
};

function loadState(): PersistedState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PERSISTED_STATE;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      ...DEFAULT_PERSISTED_STATE,
      ...parsed,
    };
  } catch {
    return DEFAULT_PERSISTED_STATE;
  }
}

export default function App() {
  const [persisted, setPersisted] = useState<PersistedState>(loadState);
  const [filterCategory, setFilterCategory] = useState<FilterCategory | 'bookmarked'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('curated');
  const [selectedExhibitId, setSelectedExhibitId] = useState<string | null>(null);

  const exhibitsSectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(persisted));
    } catch {
      // Ignore storage quota issues gracefully
    }
  }, [persisted]);

  const videoCount = useMemo(
    () => INITIAL_EXHIBITS.filter((e) => e.category === 'video').length,
    []
  );
  const whiteboardCount = useMemo(
    () => INITIAL_EXHIBITS.filter((e) => e.category === 'whiteboard').length,
    []
  );

  const getApplauseCount = (exhibitId: string, base: number) =>
    base + (persisted.applaudedIds.includes(exhibitId) ? 1 : 0);

  const getNodesForExhibit = (exhibitId: string, baseNodes: WhiteboardNode[] = []) => {
    const added = persisted.customNodesByExhibit[exhibitId] ?? [];
    return [...baseNodes, ...added];
  };

  const totalInteractions = useMemo(() => {
    return INITIAL_EXHIBITS.reduce(
      (sum, item) => sum + getApplauseCount(item.id, item.initialApplause),
      0
    );
  }, [persisted.applaudedIds]);

  const filteredExhibits = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();

    const filtered = INITIAL_EXHIBITS.filter((item) => {
      if (filterCategory === 'bookmarked') {
        if (!persisted.bookmarkedIds.includes(item.id)) return false;
      } else if (filterCategory !== 'all' && item.category !== filterCategory) {
        return false;
      }

      if (!q) return true;
      const haystack = [
        item.title,
        item.subtitle,
        item.bookTitle,
        item.bookAuthor,
        item.teamName,
        item.department,
        item.summary,
        item.readingThemeVerbatim ?? '',
        ...(item.verbatimReflections ?? []),
        ...item.members,
      ]
        .join(' ')
        .toLowerCase();
      return haystack.includes(q);
    });

    if (sortBy === 'popular') {
      return [...filtered].sort(
        (a, b) =>
          getApplauseCount(b.id, b.initialApplause) - getApplauseCount(a.id, a.initialApplause)
      );
    }
    if (sortBy === 'latest') {
      return [...filtered].sort((a, b) => b.publishedDate.localeCompare(a.publishedDate));
    }
    return filtered;
  }, [filterCategory, searchQuery, sortBy, persisted.bookmarkedIds, persisted.applaudedIds]);

  const selectedExhibit = useMemo(
    () => INITIAL_EXHIBITS.find((e) => e.id === selectedExhibitId) ?? null,
    [selectedExhibitId]
  );

  const handleToggleApplause = (exhibitId: string) => {
    setPersisted((prev) => {
      const exists = prev.applaudedIds.includes(exhibitId);
      return {
        ...prev,
        applaudedIds: exists
          ? prev.applaudedIds.filter((id) => id !== exhibitId)
          : [...prev.applaudedIds, exhibitId],
      };
    });
  };

  const handleToggleBookmark = (exhibitId: string) => {
    setPersisted((prev) => {
      const exists = prev.bookmarkedIds.includes(exhibitId);
      return {
        ...prev,
        bookmarkedIds: exists
          ? prev.bookmarkedIds.filter((id) => id !== exhibitId)
          : [...prev.bookmarkedIds, exhibitId],
      };
    });
  };

  const handleAddStickyNote = (
    exhibitId: string,
    title: string,
    body: string,
    author: string
  ) => {
    const newNode: WhiteboardNode = {
      id: `wb-custom-${Date.now()}`,
      layer: 'sticky',
      column: 3,
      title,
      body,
      author,
    };
    setPersisted((prev) => ({
      ...prev,
      customNodesByExhibit: {
        ...prev.customNodesByExhibit,
        [exhibitId]: [...(prev.customNodesByExhibit[exhibitId] ?? []), newNode],
      },
    }));
  };

  return (
    <div className="min-h-screen bg-[#F8F6F1] text-[#1C1917]">
      <Header />

      <main>
        <HeroSection
          totalExhibits={INITIAL_EXHIBITS.length}
          videoCount={videoCount}
          whiteboardCount={whiteboardCount}
          totalInteractions={totalInteractions}
        />

        {/* Exhibition Gallery & Filter Section */}
        <section
          id="exhibits"
          ref={exhibitsSectionRef}
          className="mx-auto max-w-6xl px-4 py-12 sm:px-6 sm:py-16 lg:px-8"
        >
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="text-xs font-medium tracking-[0.14em] text-[#0F5E59]">
                本屆精選成果 · Exhibition Catalog
              </p>
              <h2
                className="mt-2 font-serif text-2xl font-bold text-[#1C1917] sm:text-3xl"
                style={{ textWrap: 'balance' }}
              >
                讀書會成果展區
              </h2>
            </div>

            <p className="text-sm text-[#57534E]">
              依成果載體篩選「自拍影片」或「數位電子白板」，點擊任一展件即可展開細看內容。
            </p>
          </div>

          {/* Filter, Search & Sort Controls */}
          <div className="mt-8 flex flex-col gap-4 border-y border-stone-200 py-4 lg:flex-row lg:items-center lg:justify-between">
            {/* Segmented Filter Tabs (Horizontal Scroll Safe on Mobile) */}
            <div
              role="tablist"
              aria-label="成果類型篩選"
              className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 lg:pb-0"
            >
              {(
                [
                  { id: 'all', label: `全部成果 (${INITIAL_EXHIBITS.length})` },
                  { id: 'video', label: `自拍影片 (${videoCount})` },
                  { id: 'whiteboard', label: `數位電子白板 (${whiteboardCount})` },
                  {
                    id: 'bookmarked',
                    label: `已收藏靈感 (${persisted.bookmarkedIds.length})`,
                  },
                ] as const
              ).map((tab) => {
                const isActive = filterCategory === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setFilterCategory(tab.id)}
                    className={`min-h-[42px] rounded-lg px-4 py-2 text-xs font-medium whitespace-nowrap shrink-0 transition-colors duration-150 ${
                      isActive
                        ? 'bg-[#0F5E59] text-white'
                        : 'bg-white text-[#57534E] border border-stone-200 hover:border-stone-300 hover:text-[#1C1917]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            {/* Search & Sort Controls */}
            <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
              <div className="relative flex-1 sm:w-64">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#78716C]" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="搜尋書名、提案或部門..."
                  aria-label="搜尋成果展件"
                  className="min-h-[42px] w-full rounded-lg border border-stone-200 bg-white pl-9 pr-9 text-sm text-[#1C1917] placeholder:text-[#A8A29E] focus:border-[#0F5E59] focus:outline-none"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    aria-label="清除搜尋關鍵字"
                    className="absolute right-2 top-1/2 flex h-7 w-7 -translate-y-1/2 items-center justify-center rounded text-[#78716C] hover:text-[#1C1917]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>

              <select
                aria-label="排序方式"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="min-h-[42px] rounded-lg border border-stone-200 bg-white px-3 text-sm text-[#1C1917] focus:border-[#0F5E59] focus:outline-none"
              >
                <option value="curated">策展推薦序</option>
                <option value="popular">共鳴度最高</option>
                <option value="latest">最新發布</option>
              </select>
            </div>
          </div>

          {/* Results Grid or Empty State */}
          {filteredExhibits.length === 0 ? (
            <div className="mt-10 rounded-xl border border-stone-200 bg-white px-6 py-14 text-center">
              <p className="font-serif text-lg font-bold text-[#1C1917]">
                找不到符合目前條件的成果展件
              </p>
              <p className="mt-2 text-sm text-[#57534E]">
                試著清除搜尋關鍵字，或切換回「全部成果」瀏覽所有讀書會提案。
              </p>
              <button
                type="button"
                onClick={() => {
                  setFilterCategory('all');
                  setSearchQuery('');
                }}
                className="mt-5 inline-flex min-h-[44px] items-center rounded-lg bg-[#0F5E59] px-5 py-2.5 text-sm font-medium text-white hover:bg-[#0B4A46]"
              >
                顯示全部成果
              </button>
            </div>
          ) : (
            <div className="mt-8 space-y-8">
              {filteredExhibits
                .filter((exhibit) => Boolean(exhibit.verbatimReflections?.length))
                .map((exhibit) => (
                  <FeaturedWhiteboardCard
                    key={exhibit.id}
                    exhibit={exhibit}
                    applauseCount={getApplauseCount(exhibit.id, exhibit.initialApplause)}
                    hasApplauded={persisted.applaudedIds.includes(exhibit.id)}
                    isBookmarked={persisted.bookmarkedIds.includes(exhibit.id)}
                    onSelect={(id) => setSelectedExhibitId(id)}
                    onToggleApplause={handleToggleApplause}
                    onToggleBookmark={handleToggleBookmark}
                  />
                ))}

              {filteredExhibits.some((exhibit) => !exhibit.verbatimReflections?.length) && (
                <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 lg:gap-8">
                  {filteredExhibits
                    .filter((exhibit) => !exhibit.verbatimReflections?.length)
                    .map((exhibit) => (
                      <ExhibitCard
                        key={exhibit.id}
                        exhibit={exhibit}
                        applauseCount={getApplauseCount(exhibit.id, exhibit.initialApplause)}
                        hasApplauded={persisted.applaudedIds.includes(exhibit.id)}
                        isBookmarked={persisted.bookmarkedIds.includes(exhibit.id)}
                        onSelect={(id) => setSelectedExhibitId(id)}
                        onToggleApplause={handleToggleApplause}
                        onToggleBookmark={handleToggleBookmark}
                      />
                    ))}
                </div>
              )}
            </div>
          )}
        </section>
      </main>

      {/* Clean Institutional Footer */}
      <footer className="border-t border-stone-200 bg-[#1C1917] text-white">
        <div className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-4 px-4 py-8 text-xs text-stone-300 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div className="flex items-center gap-3.5">
            <img
              src="/assets/aistudio/White_Moxa_logo_e246f6d5.png"
              alt="Moxa"
              referrerPolicy="no-referrer"
              className="h-4 w-auto object-contain"
            />
            <span className="h-3.5 w-px bg-white/25" aria-hidden="true" />
            <span className="font-serif text-sm font-bold text-white">讀思樂</span>
          </div>
          <p className="text-stone-400">
            Moxa 讀思樂閱讀提案計畫成果展 · 讓閱讀啟動思考、拓展視野、連結彼此
          </p>
        </div>
      </footer>

      {/* Exhibit Inspection Modal */}
      {selectedExhibit && (
        <ExhibitModal
          exhibit={selectedExhibit}
          applauseCount={getApplauseCount(
            selectedExhibit.id,
            selectedExhibit.initialApplause
          )}
          hasApplauded={persisted.applaudedIds.includes(selectedExhibit.id)}
          isBookmarked={persisted.bookmarkedIds.includes(selectedExhibit.id)}
          whiteboardNodes={getNodesForExhibit(
            selectedExhibit.id,
            selectedExhibit.whiteboardNodes
          )}
          onClose={() => setSelectedExhibitId(null)}
          onToggleApplause={handleToggleApplause}
          onToggleBookmark={handleToggleBookmark}
          onAddStickyNote={handleAddStickyNote}
        />
      )}
    </div>
  );
}
