import React, { useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Check,
  ChevronLeft,
  ChevronRight,
  Newspaper,
  Plus,
  Star,
  X,
} from 'lucide-react';
import { NewsArticle } from '../types/portal';
import { NewsCardArtwork } from './PortalArtwork';

interface NewsAndSkillsRowProps {
  articles: NewsArticle[];
  interests: string[];
  skills: string[];
  selectedFilterTag: string | null;
  searchQuery: string;
  onToggleFilterTag: (tag: string) => void;
  onAddInterest: (label: string) => void;
  onRemoveInterest: (label: string) => void;
  onAddSkill: (label: string) => void;
  onRemoveSkill: (label: string) => void;
  onOpenArticle: (article: NewsArticle) => void;
  onOpenNewsHub: () => void;
}

export const NewsAndSkillsRow: React.FC<NewsAndSkillsRowProps> = ({
  articles,
  interests,
  skills,
  selectedFilterTag,
  searchQuery,
  onToggleFilterTag,
  onAddInterest,
  onRemoveInterest,
  onAddSkill,
  onRemoveSkill,
  onOpenArticle,
  onOpenNewsHub,
}) => {
  const [interestInput, setInterestInput] = useState('');
  const [skillInput, setSkillInput] = useState('');
  const [newsOffset, setNewsOffset] = useState(0);

  const filteredArticles = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const activeTags = new Set([...interests, ...skills].map((t) => t.toLowerCase()));

    return articles.filter((art) => {
      const matchesQuery =
        !query ||
        art.title.toLowerCase().includes(query) ||
        art.topic.toLowerCase().includes(query) ||
        art.summary.toLowerCase().includes(query);

      if (!matchesQuery) return false;

      if (selectedFilterTag) {
        const tagLower = selectedFilterTag.toLowerCase();
        return (
          art.topic.toLowerCase() === tagLower ||
          art.matchedTags.some((t) => t.toLowerCase() === tagLower)
        );
      }

      if (activeTags.size === 0) return true;
      return art.matchedTags.some((t) => activeTags.has(t.toLowerCase())) || true;
    });
  }, [articles, interests, skills, selectedFilterTag, searchQuery]);

  const maxStart = Math.max(0, filteredArticles.length - 3);
  const safeOffset = Math.min(newsOffset, maxStart);
  const visibleArticles = filteredArticles.slice(safeOffset, safeOffset + 3);
  const totalPages = Math.max(1, Math.ceil(filteredArticles.length / 3));
  const currentDot = Math.min(totalPages - 1, Math.floor(safeOffset / 2));

  const submitInterest = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = interestInput.trim();
    if (!clean) return;
    onAddInterest(clean);
    setInterestInput('');
  };

  const submitSkill = (e: React.FormEvent) => {
    e.preventDefault();
    const clean = skillInput.trim();
    if (!clean) return;
    onAddSkill(clean);
    setSkillInput('');
  };

  return (
    <section id="news-section" className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
      {/* Left 8 cols: My news based on interests and skills */}
      <div className="lg:col-span-8 bg-white rounded-md border border-slate-200/80 p-5 flex flex-col justify-between shadow-xs">
        <div>
          <div className="flex items-center justify-between gap-4 mb-4">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="w-7 h-7 rounded bg-[#F8ECF4] text-[#B8007E] flex items-center justify-center shrink-0">
                <Newspaper className="w-4 h-4" />
              </span>
              <h2 className="text-base font-semibold text-[#1F1D2B] truncate">
                My news based on interests and skills
              </h2>
              {selectedFilterTag && (
                <button
                  type="button"
                  onClick={() => onToggleFilterTag(selectedFilterTag)}
                  className="text-xs text-[#B8007E] hover:underline whitespace-nowrap shrink-0"
                >
                  Clear filter ({selectedFilterTag})
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={onOpenNewsHub}
              className="flex items-center gap-1 text-xs text-slate-600 hover:text-[#B8007E] transition-colors whitespace-nowrap shrink-0"
            >
              <ArrowUpRight className="w-3.5 h-3.5" />
              <span>Open News Hub</span>
            </button>
          </div>

          {visibleArticles.length === 0 ? (
            <div className="py-16 text-center border border-dashed border-slate-200 rounded-md">
              <p className="text-sm font-medium text-[#1F1D2B]">
                No articles match "{selectedFilterTag || searchQuery}"
              </p>
              <button
                type="button"
                onClick={() => selectedFilterTag && onToggleFilterTag(selectedFilterTag)}
                className="mt-2 text-xs text-[#B8007E] font-medium hover:underline"
              >
                Reset news filter
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {visibleArticles.map((article) => (
                <article
                  key={article.id}
                  onClick={() => onOpenArticle(article)}
                  className="group relative rounded-md overflow-hidden border border-slate-200/80 h-[288px] flex flex-col justify-end cursor-pointer hover:border-[#B8007E]/60 transition-colors"
                >
                  <NewsCardArtwork
                    kind={article.artKind}
                    alt={article.title}
                    className="absolute inset-0 w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-200"
                  />
                  <div className="relative z-10 mx-3 mb-3 bg-white/95 rounded p-3.5 shadow-sm">
                    <h3 className="text-xs font-bold text-[#1F1D2B] leading-snug line-clamp-2 group-hover:text-[#B8007E] transition-colors">
                      {article.title}
                    </h3>
                    <div className="mt-2 text-[11px] space-y-0.5 tabular-nums">
                      <p className="font-medium text-[#B8007E]">{article.topic}</p>
                      <p className="text-slate-700 font-medium">{article.author}</p>
                      <p className="text-[#B8007E]">{article.date}</p>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>

        {/* Carousel controls */}
        <div className="flex items-center justify-between mt-4 pt-1">
          <button
            type="button"
            onClick={() => setNewsOffset((o) => Math.max(0, o - 1))}
            disabled={safeOffset === 0}
            className="w-7 h-7 rounded flex items-center justify-center text-slate-400 hover:text-[#B8007E] disabled:opacity-30 transition-colors"
            aria-label="Previous news articles"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <div className="flex items-center gap-1.5">
            {Array.from({ length: totalPages }).map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setNewsOffset(idx * 2)}
                aria-label={`News page ${idx + 1}`}
                className={`w-2 h-2 rounded-full transition-colors ${
                  currentDot === idx ? 'bg-[#B8007E]' : 'bg-slate-300'
                }`}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={() => setNewsOffset((o) => Math.min(maxStart, o + 1))}
            disabled={safeOffset >= maxStart}
            className="w-7 h-7 rounded flex items-center justify-center text-slate-400 hover:text-[#B8007E] disabled:opacity-30 transition-colors"
            aria-label="Next news articles"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Right 4 cols: My interests and skills */}
      <div className="lg:col-span-4 bg-white rounded-md border border-slate-200/80 p-5 flex flex-col justify-between shadow-xs">
        <div className="space-y-5">
          <div className="flex items-center gap-2.5">
            <span className="w-7 h-7 rounded bg-[#F8ECF4] text-[#B8007E] flex items-center justify-center shrink-0">
              <Star className="w-4 h-4" />
            </span>
            <h2 className="text-base font-semibold text-[#1F1D2B]">My interests and skills</h2>
          </div>

          {/* Interests Block */}
          <div>
            <p className="text-xs font-medium text-slate-600 mb-2">Interests</p>
            <div className="flex flex-wrap gap-1.5">
              {interests.map((item) => {
                const active = selectedFilterTag === item;
                return (
                  <div
                    key={item}
                    className={`inline-flex items-center rounded-full border text-[11px] transition-colors ${
                      active
                        ? 'bg-[#B8007E] text-white border-[#B8007E]'
                        : 'bg-[#F7F7F9] text-[#1F1D2B] border-slate-300/80 hover:border-[#B8007E]/60'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => onToggleFilterTag(item)}
                      className="pl-2 pr-1 py-1 whitespace-nowrap flex items-center gap-1"
                      title={`Filter news by ${item}`}
                    >
                      <Check
                        className={`w-2.5 h-2.5 ${active ? 'text-white' : 'text-slate-500'}`}
                      />
                      <span>{item}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemoveInterest(item)}
                      className={`pr-2 pl-0.5 py-1 hover:opacity-75 ${
                        active ? 'text-white' : 'text-slate-400'
                      }`}
                      aria-label={`Remove interest ${item}`}
                    >
                      <X className="w-2.5 h-2.5" />
                    </button>
                  </div>
                );
              })}
            </div>

            <form onSubmit={submitInterest} className="mt-2.5 flex items-center gap-2">
              <input
                type="text"
                value={interestInput}
                onChange={(e) => setInterestInput(e.target.value)}
                placeholder="Add an interest..."
                aria-label="Add an interest"
                maxLength={32}
                className="flex-1 h-7 px-2.5 text-xs rounded border border-slate-300 focus:outline-none focus:border-[#B8007E]"
              />
              <button
                type="submit"
                className="w-7 h-7 rounded border border-slate-300 hover:border-[#B8007E] hover:text-[#B8007E] flex items-center justify-center text-slate-600 transition-colors shrink-0"
                aria-label="Add interest"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>

          {/* Skills Block */}
          <div>
            <p className="text-xs font-medium text-slate-600 mb-2">Skills</p>
            <div className="flex flex-wrap gap-1.5">
              {skills.map((item) => {
                const active = selectedFilterTag === item;
                return (
                  <div
                    key={item}
                    className={`inline-flex items-center rounded-full border text-[11px] transition-colors ${
                      active
                        ? 'bg-[#B8007E] text-white border-[#B8007E]'
                        : 'bg-[#F7F7F9] text-[#1F1D2B] border-slate-300/80 hover:border-[#B8007E]/60'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => onToggleFilterTag(item)}
                      className="pl-2 pr-1 py-1 whitespace-nowrap flex items-center gap-1"
                      title={`Filter news by ${item}`}
                    >
                      <Check
                        className={`w-2.5 h-2.5 ${active ? 'text-white' : 'text-slate-500'}`}
                      />
                      <span>{item}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemoveSkill(item)}
                      className={`pr-2 pl-0.5 py-1 hover:opacity-75 ${
                        active ? 'text-white' : 'text-slate-400'
                      }`}
                      aria-label={`Remove skill ${item}`}
                    >
                      <X className="w-2.5 h-2.5" />
                    </button>
                  </div>
                );
              })}
            </div>

            <form onSubmit={submitSkill} className="mt-2.5 flex items-center gap-2">
              <input
                type="text"
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                placeholder="Add a skill..."
                aria-label="Add a skill"
                maxLength={32}
                className="flex-1 h-7 px-2.5 text-xs rounded border border-slate-300 focus:outline-none focus:border-[#B8007E]"
              />
              <button
                type="submit"
                className="w-7 h-7 rounded border border-slate-300 hover:border-[#B8007E] hover:text-[#B8007E] flex items-center justify-center text-slate-600 transition-colors shrink-0"
                aria-label="Add skill"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
};
