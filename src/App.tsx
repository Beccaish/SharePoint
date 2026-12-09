import React, { useState } from 'react';
import {
  Bookmark,
  CheckCircle2,
  Eye,
  ShieldCheck,
  ThumbsUp,
  X,
} from 'lucide-react';
import { HeroSection } from './components/HeroSection';
import { M365AndBadgesRow } from './components/M365AndBadgesRow';
import { MyPagesSection } from './components/MyPagesSection';
import { NewsAndSkillsRow } from './components/NewsAndSkillsRow';
import { ScrollThreeBackdrop } from './components/ScrollThreeBackdrop';
import { SharePointChrome } from './components/SharePointChrome';
import { SpfxExportDrawer } from './components/SpfxExportDrawer';
import { TrainingSection } from './components/TrainingSection';
import { TrainingVideoModal } from './components/TrainingVideoModal';
import {
  FOLLOWED_SITES,
  INITIAL_BADGES,
  INITIAL_INTERESTS,
  INITIAL_SKILLS,
  MY_PAGES,
  NEWS_ARTICLES,
  TRAINING_DOCS,
  USER_PROFILE,
} from './data/portalData';
import {
  BadgeAward,
  FollowedSite,
  NewsArticle,
  PageGuide,
  QuickLinkItem,
  SpfxSecurityConfig,
  TrainingDocItem,
} from './types/portal';

type ModalState =
  | { type: 'none' }
  | { type: 'reader'; title: string; subtitle: string; body: string }
  | { type: 'new-item' }
  | { type: 'give-badge' }
  | { type: 'page-details' }
  | { type: 'analytics' }
  | { type: 'promote' }
  | { type: 'help' };

export default function App() {
  const [searchQuery, setSearchQuery] = useState('');
  const [interests, setInterests] = useState<string[]>(INITIAL_INTERESTS);
  const [skills, setSkills] = useState<string[]>(INITIAL_SKILLS);
  const [selectedFilterTag, setSelectedFilterTag] = useState<string | null>(null);
  const [articles, setArticles] = useState<NewsArticle[]>(NEWS_ARTICLES);
  const [pages, setPages] = useState<PageGuide[]>(MY_PAGES);
  const [badges, setBadges] = useState<BadgeAward[]>(INITIAL_BADGES);

  const [liked, setLiked] = useState(false);
  const [savedForLater, setSavedForLater] = useState(false);
  const [editMode, setEditMode] = useState(false);
  const [spfxDrawerOpen, setSpfxDrawerOpen] = useState(false);
  const [modal, setModal] = useState<ModalState>({ type: 'none' });
  const [activeTrainingDoc, setActiveTrainingDoc] = useState<TrainingDocItem | null>(null);
  const [completedTrainingIds, setCompletedTrainingIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('my_fresh_completed_training');
      return saved ? (JSON.parse(saved) as string[]) : [];
    } catch {
      return [];
    }
  });

  const handleToggleTrainingComplete = (id: string) => {
    setCompletedTrainingIds((prev) => {
      const next = prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id];
      try {
        localStorage.setItem('my_fresh_completed_training', JSON.stringify(next));
      } catch {
        // Ignore storage quota errors
      }
      return next;
    });
  };

  const [spfxConfig, setSpfxConfig] = useState<SpfxSecurityConfig>({
    domainIsolated: true,
    strictCsp: true,
    dataSource: 'sharepoint-rest',
    enableGraphRead: false,
    webPartTitle: 'My Fresh Intranet Portal',
    siteBrandName: 'My Fresh',
  });

  // Form states for "+ New" and "Give badge"
  const [newPageTitle, setNewPageTitle] = useState('');
  const [newPageDept, setNewPageDept] = useState('Systems & Services');
  const [badgeMessage, setBadgeMessage] = useState('');
  const [badgeSender, setBadgeSender] = useState('John Smith');

  const scrollToSection = (sectionId: string) => {
    const el = document.getElementById(sectionId);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleToggleFilterTag = (tag: string) => {
    setSelectedFilterTag((prev) => (prev === tag ? null : tag));
  };

  const handleAddInterest = (label: string) => {
    if (!interests.some((i) => i.toLowerCase() === label.toLowerCase())) {
      setInterests((prev) => [...prev, label]);
    }
  };

  const handleRemoveInterest = (label: string) => {
    setInterests((prev) => prev.filter((i) => i !== label));
    if (selectedFilterTag === label) setSelectedFilterTag(null);
  };

  const handleAddSkill = (label: string) => {
    if (!skills.some((s) => s.toLowerCase() === label.toLowerCase())) {
      setSkills((prev) => [...prev, label]);
    }
  };

  const handleRemoveSkill = (label: string) => {
    setSkills((prev) => prev.filter((s) => s !== label));
    if (selectedFilterTag === label) setSelectedFilterTag(null);
  };

  const handleCreatePage = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanTitle = newPageTitle.trim();
    if (!cleanTitle) return;

    const created: PageGuide = {
      id: `pg-${Date.now()}`,
      title: cleanTitle,
      department: newPageDept,
      author: USER_PROFILE.name,
      date: 'Today',
      summary: 'Created directly from the My Fresh portal command bar.',
    };
    setPages((prev) => [created, ...prev]);
    setArticles((prev) => [
      {
        id: `news-${Date.now()}`,
        title: cleanTitle,
        topic: newPageDept,
        author: USER_PROFILE.name,
        date: 'Today',
        summary: 'Newly published intranet guide from Systems & Services.',
        artKind: 'security',
        matchedTags: ['SharePoint'],
      },
      ...prev,
    ]);
    setNewPageTitle('');
    setModal({ type: 'none' });
  };

  const handleGiveBadge = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanMsg = badgeMessage.trim();
    if (!cleanMsg) return;
    const award: BadgeAward = {
      id: `b-${Date.now()}`,
      title: cleanMsg,
      recipient: USER_PROFILE.name,
      sender: badgeSender.trim() || 'Team Member',
      date: 'Today',
      category: 'excellence',
    };
    setBadges((prev) => [award, ...prev]);
    setBadgeMessage('');
    setModal({ type: 'none' });
  };

  const handleSelectQuickLink = (item: QuickLinkItem) => {
    setModal({
      type: 'reader',
      title: item.label,
      subtitle: 'Quick Link Destination',
      body: item.description,
    });
  };

  const handleOpenArticle = (article: NewsArticle) => {
    setModal({
      type: 'reader',
      title: article.title,
      subtitle: `${article.topic} · ${article.author} · ${article.date}`,
      body: article.summary,
    });
  };

  const handleSelectSite = (site: FollowedSite) => {
    setModal({
      type: 'reader',
      title: site.name,
      subtitle: `SharePoint Site · ${site.category}`,
      body: site.description,
    });
  };

  const handleSelectPage = (page: PageGuide) => {
    setModal({
      type: 'reader',
      title: page.title,
      subtitle: `${page.department} · ${page.author} · ${page.date}`,
      body: page.summary,
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F3F2F5] text-[#1F1D2B] relative">
      <ScrollThreeBackdrop />
      <SharePointChrome
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        onOpenSpfxDrawer={() => setSpfxDrawerOpen(true)}
        onOpenModal={(type) => setModal({ type })}
        onScrollToSection={scrollToSection}
        editMode={editMode}
        onToggleEditMode={() => setEditMode((prev) => !prev)}
      />

      {/* Main Content Container (offset for 44px left SharePoint rail on md+) */}
      <main className="flex-1 md:pl-11 relative z-10">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 py-5 space-y-5">
          {editMode && (
            <div className="bg-[#251D3A] text-white rounded-md px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#E682CC] shrink-0" />
                <span>
                  Edit preview active — customize web part properties or export the domain-isolated SPFx package.
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSpfxDrawerOpen(true)}
                  className="px-3 py-1.5 rounded bg-[#A8007B] hover:bg-[#8B0066] text-white font-medium transition-colors"
                >
                  Configure &amp; Export SPFx
                </button>
                <button
                  type="button"
                  onClick={() => setEditMode(false)}
                  className="px-3 py-1.5 rounded bg-white/10 hover:bg-white/20 text-white transition-colors"
                >
                  Done
                </button>
              </div>
            </div>
          )}

          <HeroSection
            onSelectQuickLink={handleSelectQuickLink}
            onOpenSpfxDrawer={() => setSpfxDrawerOpen(true)}
          />

          <NewsAndSkillsRow
            articles={articles}
            interests={interests}
            skills={skills}
            selectedFilterTag={selectedFilterTag}
            searchQuery={searchQuery}
            onToggleFilterTag={handleToggleFilterTag}
            onAddInterest={handleAddInterest}
            onRemoveInterest={handleRemoveInterest}
            onAddSkill={handleAddSkill}
            onRemoveSkill={handleRemoveSkill}
            onOpenArticle={handleOpenArticle}
            onOpenNewsHub={() =>
              setModal({
                type: 'reader',
                title: 'Fresh News Hub',
                subtitle: 'Curated Intranet News Center',
                body: `Showing ${articles.length} active stories tailored to your ${interests.length} interests and ${skills.length} skills.`,
              })
            }
          />

          <M365AndBadgesRow
            badges={badges}
            followedSites={FOLLOWED_SITES}
            searchQuery={searchQuery}
            onGiveBadgeClick={() => setModal({ type: 'give-badge' })}
            onSelectSite={handleSelectSite}
            onSelectFeedItem={(title, detail) =>
              setModal({
                type: 'reader',
                title,
                subtitle: 'Microsoft 365 & Intranet Item',
                body: detail,
              })
            }
          />

          <MyPagesSection
            pages={pages}
            searchQuery={searchQuery}
            onSelectPage={handleSelectPage}
          />

          <TrainingSection
            docs={TRAINING_DOCS}
            completedIds={completedTrainingIds}
            searchQuery={searchQuery}
            onSelectDoc={setActiveTrainingDoc}
          />

          {/* Page Engagement Bar */}
          <div className="pt-2 pb-4 border-t border-slate-200/80 flex flex-wrap items-center gap-6 text-xs text-slate-600 tabular-nums">
            <button
              type="button"
              onClick={() => setLiked((prev) => !prev)}
              className={`flex items-center gap-1.5 transition-colors ${
                liked ? 'text-[#A8007B] font-semibold' : 'hover:text-[#1F1D2B]'
              }`}
            >
              <ThumbsUp className="w-3.5 h-3.5" />
              <span>{liked ? 'Liked (1)' : 'Like'}</span>
            </button>

            <span className="flex items-center gap-1.5">
              <Eye className="w-3.5 h-3.5" />
              <span>155 Views</span>
            </span>

            <button
              type="button"
              onClick={() => setSavedForLater((prev) => !prev)}
              className={`flex items-center gap-1.5 transition-colors ${
                savedForLater ? 'text-[#A8007B] font-semibold' : 'hover:text-[#1F1D2B]'
              }`}
            >
              <Bookmark className="w-3.5 h-3.5" />
              <span>{savedForLater ? 'Saved for later' : 'Save for later'}</span>
            </button>
          </div>
        </div>
      </main>

      {/* Footer matching screenshot */}
      <footer className="md:pl-11 bg-[#E5E4E9]/95 border-t border-slate-300/60 text-xs text-[#434054] relative z-10">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 py-8">
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-6">
            <div>
              <h3 className="font-semibold text-[#1F1D2B] mb-2">Useful links</h3>
              <ul className="space-y-1">
                <li>
                  <button
                    type="button"
                    onClick={() => scrollToSection('pages-section')}
                    className="hover:text-[#A8007B]"
                  >
                    Sitemap
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => scrollToSection('quick-links-section')}
                    className="hover:text-[#A8007B]"
                  >
                    Internal job search
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-semibold text-[#1F1D2B] mb-2">Compliance</h3>
              <ul className="space-y-1">
                <li>
                  <button
                    type="button"
                    onClick={() => setSpfxDrawerOpen(true)}
                    className="hover:text-[#A8007B]"
                  >
                    Terms of use
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setSpfxDrawerOpen(true)}
                    className="hover:text-[#A8007B]"
                  >
                    Privacy
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-semibold text-[#1F1D2B] mb-2">Resources</h3>
              <ul className="space-y-1">
                <li>
                  <button
                    type="button"
                    onClick={() => scrollToSection('training-section')}
                    className="hover:text-[#A8007B]"
                  >
                    Training portal
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setSpfxDrawerOpen(true)}
                    className="hover:text-[#A8007B]"
                  >
                    Document Templates
                  </button>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-semibold text-[#1F1D2B] mb-2">Helpdesk</h3>
              <ul className="space-y-1 tabular-nums">
                <li>Process Assistants</li>
                <li>helpdesk@company.com</li>
                <li>02042 456288</li>
              </ul>
            </div>

            <div className="flex sm:justify-end items-start gap-2.5 text-[#1F1D2B]">
              {[
                { id: 'fb', label: 'Fresh Facebook', text: 'f' },
                { id: 'tw', label: 'Fresh Twitter', text: 't' },
                { id: 'ig', label: 'Fresh Instagram', text: 'ig' },
                { id: 'in', label: 'Fresh LinkedIn', text: 'in' },
              ].map((soc) => (
                <button
                  key={soc.id}
                  type="button"
                  onClick={() =>
                    setModal({
                      type: 'reader',
                      title: soc.label,
                      subtitle: 'Fresh Corporate Channels',
                      body: 'Official external communications are managed securely by Internal Comms.',
                    })
                  }
                  aria-label={soc.label}
                  className="w-6 h-6 rounded border border-slate-400/70 hover:border-[#B8007E] hover:text-[#B8007E] flex items-center justify-center text-[11px] font-bold transition-colors"
                >
                  {soc.text}
                </button>
              ))}
            </div>
          </div>

          <p className="mt-8 text-[11px] text-slate-600">
            Copyright 2022. Content + Cloud Ltd.
          </p>
        </div>
      </footer>

      {/* Interactive SPFx Secure Export Drawer */}
      <SpfxExportDrawer
        open={spfxDrawerOpen}
        onClose={() => setSpfxDrawerOpen(false)}
        config={spfxConfig}
        onChangeConfig={setSpfxConfig}
      />

      {/* Context Modals */}
      {modal.type !== 'none' && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-md border border-slate-200 shadow-xl w-full max-w-md overflow-hidden">
            <div className="px-5 py-3.5 bg-[#251D3A] text-white flex items-center justify-between">
              <h3 className="text-sm font-semibold">
                {modal.type === 'reader' && modal.title}
                {modal.type === 'new-item' && 'Add New Page or Guide'}
                {modal.type === 'give-badge' && 'Give Recognition Badge'}
                {modal.type === 'page-details' && 'SharePoint Page Details'}
                {modal.type === 'analytics' && 'Page Engagement Analytics'}
                {modal.type === 'promote' && 'Promote Page'}
                {modal.type === 'help' && 'Secure SPFx Loading Guide'}
              </h3>
              <button
                type="button"
                onClick={() => setModal({ type: 'none' })}
                className="text-slate-300 hover:text-white"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 text-xs text-slate-700 space-y-3">
              {modal.type === 'reader' && (
                <>
                  <p className="font-medium text-[#A8007B]">{modal.subtitle}</p>
                  <p className="leading-relaxed text-sm text-[#1F1D2B]">{modal.body}</p>
                </>
              )}

              {modal.type === 'new-item' && (
                <form onSubmit={handleCreatePage} className="space-y-3">
                  <div>
                    <label className="block font-medium mb-1">Page Title</label>
                    <input
                      type="text"
                      required
                      value={newPageTitle}
                      onChange={(e) => setNewPageTitle(e.target.value)}
                      placeholder="e.g., Guide: Hardening SPFx Manifests"
                      className="w-full h-9 px-3 rounded border border-slate-300 focus:outline-none focus:border-[#A8007B]"
                    />
                  </div>
                  <div>
                    <label className="block font-medium mb-1">Department</label>
                    <select
                      value={newPageDept}
                      onChange={(e) => setNewPageDept(e.target.value)}
                      className="w-full h-9 px-3 rounded border border-slate-300 bg-white focus:outline-none focus:border-[#A8007B]"
                    >
                      <option>Systems &amp; Services</option>
                      <option>Communication</option>
                      <option>Security &amp; Governance</option>
                    </select>
                  </div>
                  <div className="flex justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setModal({ type: 'none' })}
                      className="px-3 py-1.5 rounded border border-slate-300"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-1.5 rounded bg-[#A8007B] text-white font-medium"
                    >
                      Publish Page
                    </button>
                  </div>
                </form>
              )}

              {modal.type === 'give-badge' && (
                <form onSubmit={handleGiveBadge} className="space-y-3">
                  <div>
                    <label className="block font-medium mb-1">From</label>
                    <input
                      type="text"
                      required
                      value={badgeSender}
                      onChange={(e) => setBadgeSender(e.target.value)}
                      className="w-full h-9 px-3 rounded border border-slate-300 focus:outline-none focus:border-[#A8007B]"
                    />
                  </div>
                  <div>
                    <label className="block font-medium mb-1">Appreciation Message</label>
                    <textarea
                      required
                      rows={3}
                      value={badgeMessage}
                      onChange={(e) => setBadgeMessage(e.target.value)}
                      placeholder="Thank you for helping secure our SharePoint hub!"
                      className="w-full p-2.5 rounded border border-slate-300 focus:outline-none focus:border-[#A8007B]"
                    />
                  </div>
                  <div className="flex justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => setModal({ type: 'none' })}
                      className="px-3 py-1.5 rounded border border-slate-300"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      className="px-4 py-1.5 rounded bg-[#A8007B] text-white font-medium"
                    >
                      Send Badge
                    </button>
                  </div>
                </form>
              )}

              {modal.type === 'page-details' && (
                <div className="space-y-2 tabular-nums">
                  <p>
                    <strong>Title:</strong> My Fresh Intranet Home
                  </p>
                  <p>
                    <strong>Owner:</strong> {USER_PROFILE.name} ({USER_PROFILE.department})
                  </p>
                  <p>
                    <strong>SPFx Mode:</strong>{' '}
                    {spfxConfig.domainIsolated ? 'Domain-Isolated Web Part' : 'Standard Web Part'}
                  </p>
                  <p>
                    <strong>Custom Script Requirement:</strong> Disabled (<code>requiresCustomScript: false</code>)
                  </p>
                </div>
              )}

              {modal.type === 'analytics' && (
                <div className="grid grid-cols-3 gap-3 text-center tabular-nums">
                  <div className="p-3 rounded bg-slate-50 border border-slate-200">
                    <p className="text-lg font-bold text-[#A8007B]">155</p>
                    <p className="text-[11px] text-slate-500">Page Views</p>
                  </div>
                  <div className="p-3 rounded bg-slate-50 border border-slate-200">
                    <p className="text-lg font-bold text-[#1F1D2B]">{pages.length}</p>
                    <p className="text-[11px] text-slate-500">My Pages</p>
                  </div>
                  <div className="p-3 rounded bg-slate-50 border border-slate-200">
                    <p className="text-lg font-bold text-[#1F1D2B]">{badges.length}</p>
                    <p className="text-[11px] text-slate-500">Badges</p>
                  </div>
                </div>
              )}

              {modal.type === 'promote' && (
                <div className="space-y-2">
                  <div className="flex items-center gap-2 text-emerald-700 font-medium">
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Ready to deploy to SharePoint App Catalog</span>
                  </div>
                  <p>
                    Open <strong>SPFx Secure Export</strong> in the command bar to download the hardened package source and deploy it safely as a Tenant or Site Collection App Catalog web part.
                  </p>
                </div>
              )}

              {modal.type === 'help' && (
                <div className="space-y-2 leading-relaxed">
                  <p>
                    <strong>1. Domain Isolation:</strong> Exported SPFx configs set{' '}
                    <code>isDomainIsolated: true</code> so SharePoint runs this web part in an isolated app domain.
                  </p>
                  <p>
                    <strong>2. Strict CSP &amp; Zero CDNs:</strong> All styles and inline SVG assets bundle directly inside the <code>.sppkg</code> with zero external script or font dependencies.
                  </p>
                  <p>
                    <strong>3. Same-Origin REST:</strong> Live SharePoint data uses <code>SPHttpClient</code> with validated <code>https:</code> links.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Interactive Video Training Popup Modal */}
      <TrainingVideoModal
        doc={activeTrainingDoc}
        completed={activeTrainingDoc ? completedTrainingIds.includes(activeTrainingDoc.id) : false}
        onToggleComplete={handleToggleTrainingComplete}
        onClose={() => setActiveTrainingDoc(null)}
      />
    </div>
  );
}
