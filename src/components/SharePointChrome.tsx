import React, { useState } from 'react';
import {
  BarChart3,
  Bell,
  BookOpen,
  ChevronDown,
  Clock,
  FilePlus2,
  FileText,
  Globe,
  GraduationCap,
  Grid3X3,
  HelpCircle,
  Home,
  Info,
  Megaphone,
  Newspaper,
  Pencil,
  Search,
  Settings,
  Share2,
  ShieldCheck,
  Users,
  X,
} from 'lucide-react';
import { JohnSmithAvatar } from './PortalArtwork';

interface SharePointChromeProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
  onOpenSpfxDrawer: () => void;
  onOpenModal: (modal: 'new-item' | 'page-details' | 'analytics' | 'promote' | 'help') => void;
  onScrollToSection: (sectionId: string) => void;
  editMode: boolean;
  onToggleEditMode: () => void;
}

const NAV_DROPDOWNS: Record<string, { label: string; target: string }[]> = {
  'My Fresh': [
    { label: 'My News Feed', target: 'news-section' },
    { label: 'My Microsoft 365', target: 'm365-section' },
    { label: 'My Pages', target: 'pages-section' },
  ],
  'News Center': [
    { label: 'Curated Interest News', target: 'news-section' },
    { label: "What's New Announcements", target: 'whats-new-section' },
  ],
  Directory: [
    { label: 'My Followed Sites', target: 'sites-section' },
    { label: 'Systems & Services', target: 'pages-section' },
  ],
  'Info Hub': [
    { label: 'Quick Links & Guides', target: 'quick-links-section' },
    { label: 'Documentation & Video Training', target: 'training-section' },
    { label: 'IT Induction & Compliance', target: 'pages-section' },
  ],
  Admin: [
    { label: 'SPFx Secure Package Export', target: 'spfx-drawer' },
    { label: 'Page Analytics', target: 'analytics-modal' },
  ],
};

export const SharePointChrome: React.FC<SharePointChromeProps> = ({
  searchQuery,
  onSearchChange,
  onOpenSpfxDrawer,
  onOpenModal,
  onScrollToSection,
  editMode,
  onToggleEditMode,
}) => {
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [showAlerts, setShowAlerts] = useState(false);

  const handleDropdownItem = (target: string) => {
    setOpenMenu(null);
    if (target === 'spfx-drawer') {
      onOpenSpfxDrawer();
    } else if (target === 'analytics-modal') {
      onOpenModal('analytics');
    } else {
      onScrollToSection(target);
    }
  };

  return (
    <>
      {/* 1. SharePoint Suite Bar */}
      <header className="bg-[#2B2846] text-white h-11 px-3 flex items-center justify-between gap-4 border-b border-white/10 relative z-40">
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onScrollToSection('hero-section')}
            className="w-8 h-8 rounded flex items-center justify-center hover:bg-white/10 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
            aria-label="SharePoint App Launcher"
            title="SharePoint App Launcher"
          >
            <Grid3X3 className="w-4 h-4" />
          </button>
          <span className="text-sm font-semibold tracking-tight whitespace-nowrap shrink-0">
            SharePoint
          </span>
        </div>

        {/* Center Site Search */}
        <div className="flex-1 max-w-md mx-auto">
          <label className="relative flex items-center">
            <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search this site"
              aria-label="Search this site"
              className="w-full h-7 pl-8 pr-7 rounded bg-white text-[#1F1D2B] placeholder:text-slate-500 text-xs focus:outline-none focus:ring-2 focus:ring-[#E58BC9]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                className="absolute right-2 text-slate-500 hover:text-slate-900"
                aria-label="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </label>
        </div>

        {/* Right Suite Controls */}
        <div className="flex items-center gap-1 shrink-0 relative">
          <button
            type="button"
            onClick={() => setShowAlerts((prev) => !prev)}
            className="w-8 h-8 rounded flex items-center justify-center hover:bg-white/10 transition-colors"
            aria-label="Notifications"
            title="Notifications"
          >
            <Bell className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onOpenSpfxDrawer}
            className="w-8 h-8 rounded flex items-center justify-center hover:bg-white/10 transition-colors"
            aria-label="SPFx Security Settings"
            title="SPFx Security & Export Settings"
          >
            <Settings className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => onOpenModal('help')}
            className="w-8 h-8 rounded flex items-center justify-center hover:bg-white/10 transition-colors"
            aria-label="SharePoint Help"
            title="How SPFx Security Works"
          >
            <HelpCircle className="w-4 h-4" />
          </button>

          {showAlerts && (
            <div className="absolute right-0 top-10 w-80 bg-white text-[#1F1D2B] rounded-lg shadow-xl border border-slate-200 p-3 z-50">
              <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-100">
                <span className="text-xs font-semibold">SharePoint Notifications</span>
                <button
                  type="button"
                  onClick={() => setShowAlerts(false)}
                  className="text-slate-400 hover:text-slate-700"
                  aria-label="Close notifications"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
              <ul className="space-y-2 text-xs">
                <li className="p-2 rounded bg-slate-50">
                  <p className="font-medium text-[#1F1D2B]">SPFx Domain Isolation Ready</p>
                  <p className="text-slate-500 mt-0.5">
                    Use SPFx Secure Export to download the hardened `.sppkg` source.
                  </p>
                </li>
                <li className="p-2 rounded bg-slate-50">
                  <p className="font-medium text-[#1F1D2B]">Classic Term Store Notice</p>
                  <p className="text-slate-500 mt-0.5">Migration window scheduled for Q4.</p>
                </li>
              </ul>
            </div>
          )}
        </div>
      </header>

      {/* 2. Vibrant Magenta FRESH Brand Bar */}
      <div className="bg-[#B8007E] text-white h-12 px-4 flex items-center justify-between gap-6 relative z-30 shadow-xs">
        <div className="flex items-center gap-6 min-w-0">
          <button
            type="button"
            onClick={() => onScrollToSection('hero-section')}
            className="flex items-center gap-2 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white rounded px-1"
          >
            <svg viewBox="0 0 24 24" className="w-6 h-6 shrink-0" aria-hidden="true">
              <path d="M4 5h14v3.5H7.5v3h8.5v3.5H7.5V20H4V5z" fill="#FFFFFF" />
              <path d="M16 14h4v6h-4v-6z" fill="#F8BCE6" opacity="0.85" />
            </svg>
            <span className="text-lg font-bold tracking-wider">FRESH</span>
          </button>

          <nav className="hidden md:flex items-center gap-5 text-xs font-medium">
            {Object.keys(NAV_DROPDOWNS).map((menuName) => (
              <div key={menuName} className="relative">
                <button
                  type="button"
                  onClick={() => setOpenMenu(openMenu === menuName ? null : menuName)}
                  className="flex items-center gap-1 py-1 text-white/95 hover:text-white hover:underline underline-offset-4 whitespace-nowrap shrink-0"
                >
                  <span>{menuName}</span>
                  <ChevronDown className="w-3 h-3 opacity-85" />
                </button>

                {openMenu === menuName && (
                  <div className="absolute left-0 top-9 w-52 bg-white text-[#1F1D2B] rounded-md shadow-lg border border-slate-200 py-1 z-50">
                    {NAV_DROPDOWNS[menuName].map((item) => (
                      <button
                        key={item.label}
                        type="button"
                        onClick={() => handleDropdownItem(item.target)}
                        className="w-full text-left px-3 py-2 text-xs hover:bg-[#F8ECF4] hover:text-[#B8007E] transition-colors"
                      >
                        {item.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </nav>
        </div>

        <div className="flex items-center gap-3.5 shrink-0">
          <div className="hidden sm:flex items-center gap-2 text-xs font-medium text-white tabular-nums whitespace-nowrap">
            <span>USD $0.49</span>
            <span className="text-emerald-300">▲ 0.00</span>
          </div>
          <button
            type="button"
            onClick={() => onScrollToSection('m365-section')}
            className="w-6 h-6 rounded-full hover:bg-white/15 flex items-center justify-center text-white/90"
            title="Recent Activity"
            aria-label="Recent Activity"
          >
            <Clock className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => onScrollToSection('profile-strip')}
            className="w-7 h-7 rounded-full overflow-hidden ring-2 ring-white/50 hover:ring-white transition-all shrink-0"
            title="John Smith Profile"
          >
            <JohnSmithAvatar className="w-full h-full" />
          </button>
        </div>
      </div>

      {/* 3. SharePoint Page Command Bar */}
      <div className="bg-[#FAFAFC] border-b border-slate-200 h-10 px-4 md:pl-14 flex items-center justify-between gap-4 text-xs text-[#434054]">
        <div className="flex items-center gap-3 overflow-x-auto">
          <button
            type="button"
            onClick={() => onOpenModal('new-item')}
            className="flex items-center gap-1.5 px-2 py-1 rounded hover:bg-slate-200/60 whitespace-nowrap shrink-0"
          >
            <FilePlus2 className="w-3.5 h-3.5 text-[#B8007E]" />
            <span>New</span>
            <ChevronDown className="w-3 h-3 text-slate-400" />
          </button>
          <button
            type="button"
            onClick={() => onOpenModal('promote')}
            className="flex items-center gap-1.5 px-2 py-1 rounded hover:bg-slate-200/60 whitespace-nowrap shrink-0"
          >
            <Megaphone className="w-3.5 h-3.5 text-slate-600" />
            <span>Promote</span>
          </button>
          <button
            type="button"
            onClick={() => onOpenModal('page-details')}
            className="flex items-center gap-1.5 px-2 py-1 rounded hover:bg-slate-200/60 whitespace-nowrap shrink-0"
          >
            <Info className="w-3.5 h-3.5 text-slate-600" />
            <span>Page details</span>
          </button>
          <button
            type="button"
            onClick={() => onOpenModal('analytics')}
            className="flex items-center gap-1.5 px-2 py-1 rounded hover:bg-slate-200/60 whitespace-nowrap shrink-0"
          >
            <BarChart3 className="w-3.5 h-3.5 text-slate-600" />
            <span>Analytics</span>
          </button>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <span className="hidden lg:inline text-[11px] text-slate-500 tabular-nums whitespace-nowrap">
            Published 1/12/2022
          </span>
          <button
            type="button"
            onClick={onToggleEditMode}
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded border transition-colors whitespace-nowrap shrink-0 ${
              editMode
                ? 'bg-[#251D3A] text-white border-[#251D3A]'
                : 'bg-white text-[#1F1D2B] border-slate-200 hover:bg-slate-100'
            }`}
          >
            <Pencil className="w-3 h-3" />
            <span>{editMode ? 'Editing' : 'Edit'}</span>
          </button>
          <button
            type="button"
            onClick={() => onOpenModal('promote')}
            className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded border border-slate-200 bg-white hover:bg-slate-100 text-[#1F1D2B] transition-colors whitespace-nowrap shrink-0"
          >
            <Share2 className="w-3 h-3 text-slate-600" />
            <span>Share</span>
          </button>
          <button
            type="button"
            onClick={onOpenSpfxDrawer}
            className="flex items-center gap-1.5 px-3 py-1 rounded bg-[#B8007E] hover:bg-[#990068] text-white font-medium transition-colors whitespace-nowrap shrink-0"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>SPFx Export</span>
          </button>
        </div>
      </div>

      {/* 4. Left Vertical SharePoint App Rail */}
      <aside
        aria-label="SharePoint App Bar"
        className="hidden md:flex flex-col items-center py-3 gap-3 w-11 bg-[#F5F5F7] border-r border-slate-200/90 fixed left-0 top-[134px] bottom-0 z-20"
      >
        <button
          type="button"
          onClick={() => onScrollToSection('hero-section')}
          className="w-8 h-8 rounded flex items-center justify-center text-[#434054] hover:bg-white hover:text-[#B8007E] transition-colors"
          title="My Fresh Home"
          aria-label="My Fresh Home"
        >
          <Home className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => onScrollToSection('sites-section')}
          className="w-8 h-8 rounded flex items-center justify-center text-[#434054] hover:bg-white hover:text-[#B8007E] transition-colors"
          title="My Followed Sites"
          aria-label="My Followed Sites"
        >
          <Globe className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => onScrollToSection('news-section')}
          className="w-8 h-8 rounded flex items-center justify-center text-[#434054] hover:bg-white hover:text-[#B8007E] transition-colors"
          title="My News"
          aria-label="My News"
        >
          <Newspaper className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => onScrollToSection('m365-section')}
          className="w-8 h-8 rounded flex items-center justify-center text-[#434054] hover:bg-white hover:text-[#B8007E] transition-colors"
          title="My Microsoft 365 Files"
          aria-label="My Microsoft 365 Files"
        >
          <FileText className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => onScrollToSection('pages-section')}
          className="w-8 h-8 rounded flex items-center justify-center text-[#434054] hover:bg-white hover:text-[#B8007E] transition-colors"
          title="My Pages"
          aria-label="My Pages"
        >
          <BookOpen className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => onScrollToSection('training-section')}
          className="w-8 h-8 rounded flex items-center justify-center text-[#434054] hover:bg-white hover:text-[#B8007E] transition-colors"
          title="Documentation & Video Training"
          aria-label="Documentation & Video Training"
        >
          <GraduationCap className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => onScrollToSection('profile-strip')}
          className="w-8 h-8 rounded flex items-center justify-center text-[#434054] hover:bg-white hover:text-[#B8007E] transition-colors"
          title="People & Profile"
          aria-label="People & Profile"
        >
          <Users className="w-4 h-4" />
        </button>
      </aside>
    </>
  );
};
