export type NewsArtKind = 'word' | 'hiking' | 'notebook' | 'security' | 'analytics';

export interface NewsArticle {
  id: string;
  title: string;
  topic: string;
  author: string;
  date: string;
  summary: string;
  artKind: NewsArtKind;
  matchedTags: string[];
}

export interface QuickLinkItem {
  id: string;
  label: string;
  icon: 'mail' | 'news' | 'chart' | 'award' | 'file' | 'shield' | 'calendar' | 'users';
  description: string;
}

export interface QuickAppTile {
  id: string;
  name: string;
  shortMark: string;
  accentBg: string;
  accentFg: string;
  url: string;
}

export interface M365Category {
  id: string;
  label: string;
  count: string;
  icon:
    | 'pin'
    | 'doc'
    | 'share'
    | 'cloud'
    | 'book'
    | 'trend'
    | 'calendar'
    | 'check'
    | 'message'
    | 'users'
    | 'contact'
    | 'group'
    | 'globe'
    | 'teams'
    | 'mail'
    | 'spark';
  items: {
    id: string;
    title: string;
    detail: string;
  }[];
}

export interface WhatsNewCategory {
  id: string;
  label: string;
  count: string;
  icon: 'news' | 'events' | 'alerts' | 'documents';
  items: {
    id: string;
    title: string;
    date: string;
    summary: string;
  }[];
}

export interface BadgeAward {
  id: string;
  title: string;
  recipient: string;
  sender: string;
  date: string;
  category: 'care' | 'passion' | 'excellence';
}

export interface FollowedSite {
  id: string;
  name: string;
  category: string;
  initials: string;
  description: string;
}

export interface PageGuide {
  id: string;
  title: string;
  department: string;
  author: string;
  date: string;
  summary: string;
}

export interface SpfxSecurityConfig {
  domainIsolated: boolean;
  strictCsp: boolean;
  dataSource: 'sharepoint-rest' | 'static-preview';
  enableGraphRead: boolean;
  webPartTitle: string;
  siteBrandName: string;
}

export interface TrainingChapter {
  id: string;
  title: string;
  startSec: number;
  caption: string;
  visualFocus: 'upload' | 'permissions' | 'metadata' | 'checklist' | 'publish';
}

export interface TrainingDocItem {
  id: string;
  title: string;
  category: 'SharePoint' | 'Security & SPFx' | 'Microsoft 365';
  durationLabel: string;
  durationSec: number;
  author: string;
  updated: string;
  description: string;
  keyTakeaways: string[];
  chapters: TrainingChapter[];
}
