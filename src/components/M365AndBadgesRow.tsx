import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  Award,
  BookOpen,
  Calendar,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  Cloud,
  Contact,
  FileSpreadsheet,
  FileText,
  Flame,
  Globe,
  Layers,
  Mail,
  MessageSquare,
  Newspaper,
  Pin,
  Search,
  Share2,
  Sparkles,
  Star,
  Stethoscope,
  TrendingUp,
  Users,
} from 'lucide-react';
import { M365_CATEGORIES, WHATS_NEW_CATEGORIES } from '../data/portalData';
import { BadgeAward, FollowedSite, M365Category, WhatsNewCategory } from '../types/portal';

interface M365AndBadgesRowProps {
  badges: BadgeAward[];
  followedSites: FollowedSite[];
  searchQuery: string;
  onGiveBadgeClick: () => void;
  onSelectSite: (site: FollowedSite) => void;
  onSelectFeedItem: (title: string, detail: string) => void;
}

const renderM365Icon = (icon: M365Category['icon'], active: boolean) => {
  const cls = `w-4 h-4 ${active ? 'text-white' : 'text-[#434054]'}`;
  switch (icon) {
    case 'pin':
      return <Pin className={cls} />;
    case 'doc':
      return <FileText className={cls} />;
    case 'share':
      return <Share2 className={cls} />;
    case 'cloud':
      return <Cloud className={cls} />;
    case 'book':
      return <FileSpreadsheet className={cls} />;
    case 'trend':
      return <TrendingUp className={cls} />;
    case 'calendar':
      return <Calendar className={cls} />;
    case 'check':
      return <CheckSquare className={cls} />;
    case 'message':
      return <MessageSquare className={cls} />;
    case 'users':
      return <Users className={cls} />;
    case 'contact':
      return <Contact className={cls} />;
    case 'group':
      return <Layers className={cls} />;
    case 'globe':
      return <Globe className={cls} />;
    case 'teams':
      return <Users className={cls} />;
    case 'mail':
      return <Mail className={cls} />;
    default:
      return <Sparkles className={cls} />;
  }
};

const renderWhatsNewIcon = (icon: WhatsNewCategory['icon']) => {
  const cls = 'w-4 h-4 text-white';
  switch (icon) {
    case 'news':
      return <Newspaper className={cls} />;
    case 'events':
      return <Calendar className={cls} />;
    case 'alerts':
      return <AlertCircle className={cls} />;
    default:
      return <FileText className={cls} />;
  }
};

export const M365AndBadgesRow: React.FC<M365AndBadgesRowProps> = ({
  badges,
  followedSites,
  searchQuery,
  onGiveBadgeClick,
  onSelectSite,
  onSelectFeedItem,
}) => {
  const [activeM365Id, setActiveM365Id] = useState<string>('pinned');
  const [activeWhatsNewId, setActiveWhatsNewId] = useState<string>('news');
  const [badgeIdx, setBadgeIdx] = useState<number>(0);
  const [sitePage, setSitePage] = useState<number>(1);
  const [siteSearchOpen, setSiteSearchOpen] = useState(false);
  const [siteQuery, setSiteQuery] = useState('');

  const activeM365 = useMemo(
    () => M365_CATEGORIES.find((c) => c.id === activeM365Id) ?? M365_CATEGORIES[0],
    [activeM365Id]
  );

  const activeWhatsNew = useMemo(
    () => WHATS_NEW_CATEGORIES.find((c) => c.id === activeWhatsNewId) ?? WHATS_NEW_CATEGORIES[0],
    [activeWhatsNewId]
  );

  const currentBadge = badges[badgeIdx % Math.max(1, badges.length)] ?? badges[0];

  const filteredSites = useMemo(() => {
    const q = (siteQuery || searchQuery).trim().toLowerCase();
    if (!q) return followedSites;
    return followedSites.filter(
      (s) => s.name.toLowerCase().includes(q) || s.category.toLowerCase().includes(q)
    );
  }, [followedSites, siteQuery, searchQuery]);

  const totalSitePages = Math.max(1, Math.ceil(filteredSites.length / 4));
  const safeSitePage = Math.min(sitePage, totalSitePages);
  const visibleSites = filteredSites.slice((safeSitePage - 1) * 4, safeSitePage * 4);

  return (
    <section className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
      {/* Left 8 Columns: My Microsoft 365 + What's New */}
      <div className="lg:col-span-8 space-y-5">
        {/* My Microsoft 365 Card */}
        <div
          id="m365-section"
          className="bg-[#DFDFE3] rounded-md border border-slate-300/70 p-5 shadow-xs"
        >
          <div className="flex items-center gap-2.5 mb-4">
            <div className="grid grid-cols-3 gap-0.5 w-5 h-5 p-0.5 shrink-0" aria-hidden="true">
              <span className="rounded-xs bg-[#D83B01]" />
              <span className="rounded-xs bg-[#107C10]" />
              <span className="rounded-xs bg-[#0078D4]" />
              <span className="rounded-xs bg-[#B8007E]" />
              <span className="rounded-xs bg-[#FFB900]" />
              <span className="rounded-xs bg-[#00BCF2]" />
              <span className="rounded-xs bg-[#5C2D91]" />
              <span className="rounded-xs bg-[#008272]" />
              <span className="rounded-xs bg-[#E81123]" />
            </div>
            <h2 className="text-base font-semibold text-[#1F1D2B]">My Microsoft 365</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
            {/* 16 Tile Matrix */}
            <div className="md:col-span-7 grid grid-cols-3 sm:grid-cols-6 gap-2">
              {M365_CATEGORIES.map((cat) => {
                const isActive = cat.id === activeM365.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setActiveM365Id(cat.id)}
                    className={`rounded p-2 flex flex-col justify-between min-h-[68px] text-left transition-all border ${
                      isActive
                        ? 'bg-[#B8007E] text-white border-[#B8007E] shadow-sm'
                        : 'bg-white text-[#1F1D2B] border-slate-200/70 hover:border-[#B8007E]/60'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-1 w-full">
                      {renderM365Icon(cat.icon, isActive)}
                      <span
                        className={`text-xs font-semibold tabular-nums ${
                          isActive ? 'text-white' : 'text-[#B8007E]'
                        }`}
                      >
                        {cat.count}
                      </span>
                    </div>
                    <span
                      className={`text-[10px] leading-tight mt-1.5 line-clamp-2 ${
                        isActive ? 'text-white/95 font-medium' : 'text-slate-600'
                      }`}
                    >
                      {cat.label}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Right Active Category Items */}
            <div className="md:col-span-5">
              <ul className="space-y-2.5">
                {activeM365.items.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => onSelectFeedItem(item.title, item.detail)}
                      className="w-full text-left flex items-start gap-2.5 group"
                    >
                      <span className="w-4 h-4 rounded-xs bg-[#CEAAC7]/70 text-[#88005E] flex items-center justify-center mt-0.5 shrink-0">
                        <FileText className="w-2.5 h-2.5" />
                      </span>
                      <span className="text-xs text-[#2D2A3E] group-hover:text-[#B8007E] group-hover:underline leading-snug">
                        {item.title}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>

        {/* What's New Dark Plum Card */}
        <div
          id="whats-new-section"
          className="bg-[#241C3A] text-white rounded-md p-5 shadow-xs"
        >
          <div className="flex items-center gap-2.5 mb-4">
            <span className="w-7 h-7 rounded bg-white/10 text-[#E682CC] flex items-center justify-center shrink-0">
              <Sparkles className="w-4 h-4" />
            </span>
            <h2 className="text-base font-semibold text-white">What's New</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
            <div className="md:col-span-6 grid grid-cols-4 gap-2.5">
              {WHATS_NEW_CATEGORIES.map((cat) => {
                const isActive = cat.id === activeWhatsNew.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setActiveWhatsNewId(cat.id)}
                    className={`rounded p-2.5 flex flex-col justify-between min-h-[68px] text-left transition-colors ${
                      isActive
                        ? 'bg-[#B8007E] text-white'
                        : 'bg-[#1A142B] text-slate-200 hover:bg-[#32274D]'
                    }`}
                  >
                    <div className="flex items-start justify-between w-full">
                      {renderWhatsNewIcon(cat.icon)}
                      <span className="text-xs font-semibold tabular-nums">{cat.count}</span>
                    </div>
                    <span className="text-[11px] font-medium mt-2 truncate">{cat.label}</span>
                  </button>
                );
              })}
            </div>

            <div className="md:col-span-6">
              <ul className="space-y-2">
                {activeWhatsNew.items.map((item) => (
                  <li key={item.id}>
                    <button
                      type="button"
                      onClick={() => onSelectFeedItem(item.title, `${item.date} — ${item.summary}`)}
                      className="w-full text-left flex items-start gap-2.5 group"
                    >
                      <span className="w-3.5 h-3.5 rounded-full bg-white/15 flex items-center justify-center mt-0.5 shrink-0">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#E58BC9]" />
                      </span>
                      <span className="text-xs text-slate-100 group-hover:text-[#F4A7DF] group-hover:underline leading-snug">
                        {item.title}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>

      {/* Right 4 Columns: My badges + My followed sites */}
      <div className="lg:col-span-4 space-y-5">
        {/* My Badges Card */}
        <div className="bg-[#ECECEF] rounded-md border border-slate-200/90 p-5 shadow-xs">
          <h2 className="text-base font-semibold text-[#1F1D2B]">My badges</h2>

          <div className="flex items-center gap-3 mt-2.5 mb-4">
            <span className="w-7 h-7 rounded-full bg-white flex items-center justify-center text-[#0078D4] shadow-2xs">
              <Stethoscope className="w-4 h-4" />
            </span>
            <span className="w-7 h-7 rounded-full bg-white flex items-center justify-center text-[#D83B01] shadow-2xs">
              <Flame className="w-4 h-4" />
            </span>
            <span className="w-7 h-7 rounded-full bg-white flex items-center justify-center text-[#F59E0B] shadow-2xs">
              <Star className="w-4 h-4 fill-amber-400" />
            </span>
          </div>

          <div className="flex items-center justify-between gap-2 mb-2.5">
            <span className="text-xs font-medium text-slate-700">Recent badges</span>
            <button
              type="button"
              onClick={onGiveBadgeClick}
              className="flex items-center gap-1 text-xs font-medium text-[#1F1D2B] hover:text-[#B8007E] transition-colors"
            >
              <Award className="w-3.5 h-3.5 text-[#B8007E]" />
              <span>Give badge</span>
            </button>
          </div>

          {currentBadge && (
            <div className="rounded-md overflow-hidden border border-slate-200 bg-white flex min-h-[82px]">
              <div className="w-20 bg-[#241C3A] text-white flex items-center justify-center shrink-0">
                <Award className="w-8 h-8 text-white/95" />
              </div>
              <div className="p-3 flex flex-col justify-center min-w-0 flex-1 bg-[#E5E5E8]/60">
                <p className="text-xs font-medium text-[#1F1D2B] leading-snug">
                  {currentBadge.title}
                </p>
                <p className="text-[11px] text-[#B8007E] mt-1 tabular-nums">
                  {currentBadge.date} · From {currentBadge.sender}
                </p>
              </div>
            </div>
          )}

          <div className="flex items-center justify-between mt-3">
            <button
              type="button"
              onClick={() => setBadgeIdx((i) => (i - 1 + badges.length) % badges.length)}
              className="p-1 text-slate-400 hover:text-[#B8007E]"
              aria-label="Previous badge"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <div className="flex items-center gap-1.5">
              {badges.map((b, idx) => (
                <button
                  key={b.id}
                  type="button"
                  onClick={() => setBadgeIdx(idx)}
                  aria-label={`Badge ${idx + 1}`}
                  className={`w-1.5 h-1.5 rounded-full ${
                    badgeIdx % badges.length === idx ? 'bg-[#B8007E]' : 'bg-slate-300'
                  }`}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={() => setBadgeIdx((i) => (i + 1) % badges.length)}
              className="p-1 text-slate-400 hover:text-[#B8007E]"
              aria-label="Next badge"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* My Followed Sites Card */}
        <div
          id="sites-section"
          className="bg-white rounded-md border border-slate-200/80 p-5 shadow-xs"
        >
          <div className="flex items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2.5">
              <span className="w-7 h-7 rounded bg-[#F8ECF4] text-[#B8007E] flex items-center justify-center shrink-0">
                <BookOpen className="w-4 h-4" />
              </span>
              <h2 className="text-base font-semibold text-[#1F1D2B]">My followed sites</h2>
            </div>
          </div>

          <div className="flex items-center justify-end mb-3">
            <button
              type="button"
              onClick={() => setSiteSearchOpen((prev) => !prev)}
              className="flex items-center gap-1 text-xs text-slate-600 hover:text-[#B8007E] transition-colors"
            >
              <Search className="w-3.5 h-3.5" />
              <span>Open sites search</span>
            </button>
          </div>

          {siteSearchOpen && (
            <div className="mb-3">
              <input
                type="search"
                value={siteQuery}
                onChange={(e) => {
                  setSiteQuery(e.target.value);
                  setSitePage(1);
                }}
                placeholder="Filter followed sites..."
                aria-label="Filter followed sites"
                className="w-full h-8 px-2.5 text-xs rounded border border-slate-300 focus:outline-none focus:border-[#B8007E]"
              />
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {visibleSites.map((site) => (
              <button
                key={site.id}
                type="button"
                onClick={() => onSelectSite(site)}
                className="flex items-center gap-2.5 p-2 rounded bg-[#F2F2F5] hover:bg-[#F8ECF4] border border-transparent hover:border-[#B8007E]/35 text-left transition-colors group"
              >
                <span className="w-8 h-8 rounded bg-[#241C3A] text-white text-xs font-bold flex items-center justify-center shrink-0">
                  {site.initials}
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-[#1F1D2B] group-hover:text-[#B8007E] truncate">
                    {site.name}
                  </p>
                  <p className="text-[11px] text-[#B8007E] truncate">{site.category}</p>
                </div>
              </button>
            ))}
          </div>

          {/* Pagination */}
          <div className="flex items-center justify-center gap-2 mt-4 text-xs tabular-nums">
            <button
              type="button"
              onClick={() => setSitePage((p) => Math.max(1, p - 1))}
              disabled={safeSitePage <= 1}
              className="p-1 text-slate-400 hover:text-[#B8007E] disabled:opacity-30"
              aria-label="Previous followed sites page"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>

            {Array.from({ length: totalSitePages }).map((_, idx) => {
              const pageNum = idx + 1;
              const active = safeSitePage === pageNum;
              return (
                <button
                  key={pageNum}
                  type="button"
                  onClick={() => setSitePage(pageNum)}
                  className={`w-6 h-6 rounded border text-[11px] font-medium transition-colors ${
                    active
                      ? 'bg-[#F8ECF4] border-[#B8007E] text-[#B8007E]'
                      : 'border-transparent text-slate-600 hover:text-[#B8007E]'
                  }`}
                >
                  {pageNum}
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => setSitePage((p) => Math.min(totalSitePages, p + 1))}
              disabled={safeSitePage >= totalSitePages}
              className="p-1 text-slate-400 hover:text-[#B8007E] disabled:opacity-30"
              aria-label="Next followed sites page"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};
