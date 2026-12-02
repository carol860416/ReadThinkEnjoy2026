export type ExhibitCategory = 'video' | 'whiteboard';

export type FilterCategory = 'all' | ExhibitCategory;

export type SortOption = 'curated' | 'popular' | 'latest';

export interface VideoChapter {
  id: string;
  timeLabel: string;
  startSeconds: number;
  title: string;
  speaker: string;
  caption: string;
  keyTakeaway: string;
}

export type WhiteboardLayer = 'question' | 'insight' | 'proposal' | 'sticky';

export interface WhiteboardNode {
  id: string;
  layer: WhiteboardLayer;
  column: number; // 0: 問題意識, 1: 書中洞見, 2: 行動提案, 3: 跨組便利貼
  title: string;
  body: string;
  author: string;
  connections?: string[];
}

export interface ExhibitComment {
  id: string;
  authorName: string;
  department: string;
  content: string;
  createdAt: string;
  isVisitorAdded?: boolean;
}

export interface FigmaNavigationStep {
  id: string;
  stepNumber: string;
  zoneLabel: string;
  title: string;
  description: string;
}

export interface ExhibitItem {
  id: string;
  accessionCode: string;
  category: ExhibitCategory;
  isFigmaBoard?: boolean;
  boardImageUrl?: string;
  figmaUrl?: string;
  figmaEmbedUrl?: string;
  navigationGuide?: FigmaNavigationStep[];
  headingPrefix?: string;
  readingThemeVerbatim?: string;
  verbatimReflections?: string[];
  title: string;
  subtitle: string;
  bookTitle: string;
  bookAuthor: string;
  teamName: string;
  department: string;
  members: string[];
  publishedDate: string;
  durationLabel?: string; // for video e.g. "16:9 影片成果"
  durationSeconds?: number;
  youtubeEmbedUrl?: string;
  boardToolLabel?: string; // for whiteboard e.g. "Miro 共創白板 · 14 節點"
  thumbnail: string;
  summary: string;
  problemStatement: string;
  proposalAction: string;
  expectedImpact: string;
  featuredQuote: string;
  initialApplause: number;
  initialBookmarks: number;
  chapters?: VideoChapter[];
  whiteboardNodes?: WhiteboardNode[];
  initialComments: ExhibitComment[];
}

export interface ExchangeNote {
  id: string;
  authorName: string;
  department: string;
  targetExhibitId?: string;
  targetExhibitTitle?: string;
  message: string;
  createdAt: string;
  likes: number;
}
