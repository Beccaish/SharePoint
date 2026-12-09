import React, { useState } from 'react';
import {
  Award,
  BarChart2,
  Calendar,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ChevronUp,
  FileText,
  Grid3X3,
  Info,
  Mail,
  Newspaper,
  Shield,
  Users,
} from 'lucide-react';
import { QUICK_APPS_PAGES, QUICK_LINKS_PAGES, USER_PROFILE } from '../data/portalData';
import { QuickLinkItem } from '../types/portal';
import { HeroThreeBanner } from './HeroThreeBanner';
import { JohnSmithAvatar } from './PortalArtwork';

interface HeroSectionProps {
  onSelectQuickLink: (item: QuickLinkItem) => void;
  onOpenSpfxDrawer: () => void;
}

const renderQuickLinkIcon = (icon: QuickLinkItem['icon']) => {
  const cls = 'w-4 h-4 text-[#434054] shrink-0';
  switch (icon) {
    case 'mail':
      return <Mail className={cls} />;
    case 'news':
      return <Newspaper className={cls} />;
    case 'chart':
      return <BarChart2 className={cls} />;
    case 'award':
      return <Award className={cls} />;
    case 'shield':
      return <Shield className={cls} />;
    case 'calendar':
      return <Calendar className={cls} />;
    case 'users':
      return <Users className={cls} />;
    default:
      return <FileText className={cls} />;
  }
};

export const HeroSection: React.FC<HeroSectionProps> = ({
  onSelectQuickLink,
  onOpenSpfxDrawer,
}) => {
  const [appPage, setAppPage] = useState(0);
  const [quickLinksPage, setQuickLinksPage] = useState(0);
  const [profileExpanded, setProfileExpanded] = useState(false);
  const [hoverProfileOpen, setHoverProfileOpen] = useState(false);

  const currentApps = QUICK_APPS_PAGES[appPage] ?? QUICK_APPS_PAGES[0];
  const currentQuickLinks = QUICK_LINKS_PAGES[quickLinksPage] ?? QUICK_LINKS_PAGES[0];

  return (
    <section id="hero-section" className="space-y-4">
      {/* Main Hero Banner + Right Dark Profile Panel */}
      <div className="relative rounded-md overflow-visible shadow-sm">
        <div className="grid grid-cols-1 lg:grid-cols-12 rounded-md overflow-hidden bg-[#211D34]">
          {/* Left Scenic Banner (~75%) powered by Three.js creative scroll shader */}
          <div className="lg:col-span-9 relative min-h-[240px] sm:min-h-[268px] flex items-center overflow-hidden">
            <HeroThreeBanner className="absolute inset-0 w-full h-full" />
            <div className="absolute inset-0 bg-gradient-to-r from-black/40 via-black/10 to-transparent pointer-events-none" />

            {/* Left social micro-rail matching screenshot */}
            <div className="relative z-10 pl-3 pr-2 flex flex-col gap-2">
              <a
                href="#social-ig"
                onClick={(e) => {
                  e.preventDefault();
                  onOpenSpfxDrawer();
                }}
                aria-label="Fresh Instagram"
                className="w-5 h-5 rounded-full bg-[#B8007E] text-white text-[10px] font-bold flex items-center justify-center hover:scale-105 transition-transform shadow-xs"
              >
                ig
              </a>
              <a
                href="#social-x"
                onClick={(e) => {
                  e.preventDefault();
                  onOpenSpfxDrawer();
                }}
                aria-label="Fresh Twitter"
                className="w-5 h-5 rounded-full bg-[#1DA1F2] text-white text-[10px] font-bold flex items-center justify-center hover:scale-105 transition-transform shadow-xs"
              >
                t
              </a>
              <a
                href="#social-in"
                onClick={(e) => {
                  e.preventDefault();
                  onOpenSpfxDrawer();
                }}
                aria-label="Fresh LinkedIn"
                className="w-5 h-5 rounded-full bg-[#0A66C2] text-white text-[10px] font-bold flex items-center justify-center hover:scale-105 transition-transform shadow-xs"
              >
                in
              </a>
            </div>

            <div className="relative z-10 px-4 py-10">
              <h1 className="text-4xl sm:text-5xl font-light text-white tracking-tight drop-shadow-sm">
                My Fresh
              </h1>
            </div>

            {/* Bottom-right 9-dot app icon inside hero photo */}
            <button
              type="button"
              onClick={onOpenSpfxDrawer}
              title="Open SPFx App Settings"
              aria-label="Open SPFx App Settings"
              className="absolute bottom-3 right-3 z-10 w-7 h-7 rounded bg-black/35 hover:bg-black/55 text-white flex items-center justify-center transition-colors"
            >
              <Grid3X3 className="w-4 h-4" />
            </button>
          </div>

          {/* Right Dark Plum Profile & Personal Shortcuts (~25%) */}
          <div className="lg:col-span-3 bg-[#211D34] text-white p-4 flex flex-col justify-between relative">
            <div className="flex items-start gap-3">
              <div
                className="relative shrink-0"
                onMouseEnter={() => setHoverProfileOpen(true)}
                onMouseLeave={() => setHoverProfileOpen(false)}
              >
                <button
                  type="button"
                  onClick={() => setHoverProfileOpen((prev) => !prev)}
                  className="w-13 h-13 rounded-full overflow-hidden ring-2 ring-white/30 hover:ring-[#E58BC9] transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                  aria-label="Open John Smith profile panel"
                >
                  <JohnSmithAvatar className="w-full h-full" />
                </button>

                {hoverProfileOpen && (
                  <div className="absolute right-0 lg:right-auto lg:left-0 top-15 w-64 bg-white text-[#1F1D2B] rounded-md shadow-xl border border-slate-200 p-3 z-50">
                    <p className="text-xs font-semibold">{USER_PROFILE.name}</p>
                    <p className="text-[11px] text-[#B8007E] font-medium">{USER_PROFILE.role}</p>
                    <div className="mt-2 pt-2 border-t border-slate-100 space-y-1 text-[11px] text-slate-600">
                      <p>{USER_PROFILE.department}</p>
                      <p>{USER_PROFILE.location}</p>
                      <p className="truncate">{USER_PROFILE.email}</p>
                    </div>
                  </div>
                )}
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-white truncate">{USER_PROFILE.name}</p>
                <p className="text-[11px] text-slate-300 truncate">{USER_PROFILE.role}</p>
                <div className="mt-1.5 flex items-center gap-2">
                  <span className="text-[11px] text-slate-300 truncate">Internal Systems</span>
                  <button
                    type="button"
                    onClick={() => setProfileExpanded((prev) => !prev)}
                    className="px-2 py-0.5 rounded bg-white text-[#1F1D2B] text-[10px] font-semibold hover:bg-slate-100 transition-colors whitespace-nowrap shrink-0"
                  >
                    Manage
                  </button>
                </div>
              </div>
            </div>

            {/* 2x2 Quick Apps Grid */}
            <div className="grid grid-cols-2 gap-x-3 gap-y-2.5 mt-4">
              {currentApps.map((app) => (
                <a
                  key={app.id}
                  href={app.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 group rounded px-1 py-1 hover:bg-white/10 transition-colors"
                >
                  <span
                    className="w-6 h-6 rounded flex items-center justify-center text-[11px] font-bold shrink-0"
                    style={{ backgroundColor: app.accentBg, color: app.accentFg }}
                  >
                    {app.shortMark}
                  </span>
                  <span className="text-[11px] text-slate-200 group-hover:text-white truncate">
                    {app.name}
                  </span>
                </a>
              ))}
            </div>

            {/* App Carousel Pagination */}
            <div className="mt-3 flex items-center justify-between text-slate-400">
              <button
                type="button"
                onClick={() =>
                  setAppPage((p) => (p - 1 + QUICK_APPS_PAGES.length) % QUICK_APPS_PAGES.length)
                }
                className="p-1 hover:text-white transition-colors"
                aria-label="Previous quick apps"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
              </button>
              <div className="flex items-center gap-1.5">
                {QUICK_APPS_PAGES.map((_, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setAppPage(idx)}
                    aria-label={`Quick apps page ${idx + 1}`}
                    className={`w-1.5 h-1.5 rounded-full transition-colors ${
                      appPage === idx ? 'bg-white' : 'bg-white/30'
                    }`}
                  />
                ))}
              </div>
              <button
                type="button"
                onClick={() => setAppPage((p) => (p + 1) % QUICK_APPS_PAGES.length)}
                className="p-1 hover:text-white transition-colors"
                aria-label="Next quick apps"
              >
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>

        {/* Overlapping Magenta Tip Banner */}
        <button
          type="button"
          onClick={() => setHoverProfileOpen((prev) => !prev)}
          className="mt-2 lg:mt-0 lg:absolute lg:left-6 lg:-bottom-5 z-20 max-w-md bg-[#B8007E] hover:bg-[#990068] text-white px-4 py-2.5 rounded-lg shadow-md flex items-center gap-3 text-left transition-colors"
        >
          <Info className="w-4 h-4 shrink-0 text-white/95" />
          <span className="text-xs leading-snug">
            Did you know you can open the profile panel if you hover over your profile image above?
          </span>
        </button>
      </div>

      {/* Quick Links Strip */}
      <div id="quick-links-section" className="pt-4 lg:pt-7">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() =>
              setQuickLinksPage(
                (p) => (p - 1 + QUICK_LINKS_PAGES.length) % QUICK_LINKS_PAGES.length
              )
            }
            className="w-7 h-7 rounded-full flex items-center justify-center text-slate-400 hover:text-[#B8007E] hover:bg-white transition-colors shrink-0"
            aria-label="Previous quick links"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {currentQuickLinks.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectQuickLink(item)}
                className="relative bg-[#F5F5F7] hover:bg-white border border-slate-200/90 hover:border-[#B8007E]/50 rounded px-3.5 py-3 flex items-center gap-3 text-left shadow-2xs hover:shadow-sm transition-all group"
              >
                {item.id === 'ql-4' && (
                  <span
                    className="absolute -top-2 -left-2 w-4 h-4 rounded-full bg-white border border-slate-300 text-[10px] text-slate-500 flex items-center justify-center"
                    aria-hidden="true"
                  >
                    i
                  </span>
                )}
                <span className="w-8 h-8 rounded bg-white border border-slate-200/70 group-hover:bg-[#F8ECF4] flex items-center justify-center transition-colors shrink-0">
                  {renderQuickLinkIcon(item.icon)}
                </span>
                <span className="text-xs font-medium text-[#1F1D2B] group-hover:text-[#B8007E] truncate">
                  {item.label}
                </span>
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setQuickLinksPage((p) => (p + 1) % QUICK_LINKS_PAGES.length)}
            className="w-7 h-7 rounded-full flex items-center justify-center text-slate-400 hover:text-[#B8007E] hover:bg-white transition-colors shrink-0"
            aria-label="Next quick links"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        {/* Quick Links Dots */}
        <div className="flex items-center justify-center gap-1.5 mt-3">
          {QUICK_LINKS_PAGES.map((_, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setQuickLinksPage(idx)}
              aria-label={`Quick links page ${idx + 1}`}
              className={`w-2 h-2 rounded-full transition-colors ${
                quickLinksPage === idx ? 'bg-[#B8007E]' : 'bg-slate-300 hover:bg-slate-400'
              }`}
            />
          ))}
        </div>
      </div>

      {/* Magenta User Profile Strip */}
      <div id="profile-strip" className="relative pt-1">
        <div className="bg-gradient-to-r from-[#A8007B] via-[#B8007E] to-[#C8008F] text-white rounded-md px-5 py-3 flex items-center justify-between gap-4 shadow-sm">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-full overflow-hidden ring-2 ring-white/50 shrink-0">
              <JohnSmithAvatar className="w-full h-full" />
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-white truncate">{USER_PROFILE.name}</p>
              <p className="text-[11px] text-white/90 truncate">
                {USER_PROFILE.role} · {USER_PROFILE.department}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0 tabular-nums">
            <span className="w-6 h-5 rounded bg-white text-[#B8007E] flex items-center justify-center">
              <FileText className="w-3 h-3" />
            </span>
            <span className="px-2 py-0.5 rounded bg-white text-[#1F1D2B] text-[11px] font-semibold">
              422
            </span>
            <span className="px-2 py-0.5 rounded bg-[#211D34] text-white text-[11px] font-semibold">
              365
            </span>
          </div>
        </div>

        {/* Center Chevron Expand Button */}
        <div className="flex justify-center -mt-3 relative z-10">
          <button
            type="button"
            onClick={() => setProfileExpanded((prev) => !prev)}
            className="w-6 h-6 rounded-full bg-[#B8007E] hover:bg-[#990068] text-white border-2 border-[#F3F2F5] flex items-center justify-center shadow-sm transition-colors"
            aria-label={profileExpanded ? 'Collapse profile details' : 'Expand profile details'}
          >
            {profileExpanded ? (
              <ChevronUp className="w-3.5 h-3.5" />
            ) : (
              <ChevronDown className="w-3.5 h-3.5" />
            )}
          </button>
        </div>

        {profileExpanded && (
          <div className="mt-2 bg-white border border-slate-200 rounded-md p-4 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div>
              <p className="text-slate-500">Email</p>
              <p className="font-medium text-[#1F1D2B] mt-0.5 break-all">{USER_PROFILE.email}</p>
            </div>
            <div>
              <p className="text-slate-500">Office & Phone</p>
              <p className="font-medium text-[#1F1D2B] mt-0.5 tabular-nums">
                {USER_PROFILE.location} · {USER_PROFILE.officePhone}
              </p>
            </div>
            <div>
              <p className="text-slate-500">Reporting Manager</p>
              <p className="font-medium text-[#1F1D2B] mt-0.5">{USER_PROFILE.manager}</p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
