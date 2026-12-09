import React, { useMemo, useState } from 'react';
import { CheckCircle2, FileText, GraduationCap, PlayCircle } from 'lucide-react';
import { TrainingDocItem } from '../types/portal';

interface TrainingSectionProps {
  docs: TrainingDocItem[];
  completedIds: string[];
  searchQuery: string;
  onSelectDoc: (doc: TrainingDocItem) => void;
}

const CATEGORIES: Array<'All' | TrainingDocItem['category']> = [
  'All',
  'SharePoint',
  'Security & SPFx',
  'Microsoft 365',
];

export const TrainingSection: React.FC<TrainingSectionProps> = ({
  docs,
  completedIds,
  searchQuery,
  onSelectDoc,
}) => {
  const [activeCategory, setActiveCategory] = useState<'All' | TrainingDocItem['category']>('All');

  const filteredDocs = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return docs.filter((d) => {
      const matchesCat = activeCategory === 'All' || d.category === activeCategory;
      const matchesQuery =
        !q ||
        d.title.toLowerCase().includes(q) ||
        d.category.toLowerCase().includes(q) ||
        d.description.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [docs, activeCategory, searchQuery]);

  const completedCount = docs.filter((d) => completedIds.includes(d.id)).length;

  return (
    <section
      id="training-section"
      className="bg-white rounded-md border border-slate-200/80 p-5 shadow-xs"
    >
      <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
        <div className="flex items-center gap-2.5">
          <span className="w-7 h-7 rounded bg-[#F8ECF4] text-[#B8007E] flex items-center justify-center shrink-0">
            <GraduationCap className="w-4 h-4" />
          </span>
          <div>
            <h2 className="text-base font-semibold text-[#1F1D2B]">
              Documentation &amp; Video Training
            </h2>
            <p className="text-[11px] text-slate-500 tabular-nums">
              Select any document to launch its interactive video walkthrough · {completedCount} of{' '}
              {docs.length} completed
            </p>
          </div>
        </div>

        {/* Segmented Category Filter */}
        <div className="flex items-center gap-1 p-1 bg-[#F3F2F5] rounded-md overflow-x-auto">
          {CATEGORIES.map((cat) => {
            const active = activeCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-white text-[#B8007E] shadow-2xs'
                    : 'text-slate-600 hover:text-[#1F1D2B]'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {filteredDocs.length === 0 ? (
        <div className="py-10 text-center text-sm text-slate-500 border border-dashed border-slate-200 rounded">
          No training documents match "{searchQuery}".
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredDocs.map((doc) => {
            const isDone = completedIds.includes(doc.id);
            return (
              <button
                key={doc.id}
                type="button"
                onClick={() => onSelectDoc(doc)}
                className="group text-left rounded-md border border-slate-200/90 hover:border-[#B8007E]/60 bg-[#FAFAFC] hover:bg-white p-4 flex flex-col justify-between gap-3 transition-all shadow-2xs hover:shadow-sm"
              >
                <div className="flex items-start gap-3">
                  <span className="w-10 h-10 rounded bg-[#241C3A] group-hover:bg-[#B8007E] text-white flex items-center justify-center shrink-0 transition-colors">
                    <FileText className="w-4 h-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <h3 className="text-xs font-semibold text-[#1F1D2B] group-hover:text-[#B8007E] leading-snug line-clamp-2">
                      {doc.title}
                    </h3>
                    <p className="text-[11px] text-slate-500 mt-1 tabular-nums">
                      <span className="text-[#B8007E] font-medium">{doc.category}</span> ·{' '}
                      {doc.durationLabel} · {doc.author}
                    </p>
                  </div>
                </div>

                <p className="text-xs text-slate-600 leading-relaxed line-clamp-2">
                  {doc.description}
                </p>

                <div className="pt-2 border-t border-slate-200/70 flex items-center justify-between text-xs">
                  <span className="flex items-center gap-1.5 font-medium text-[#B8007E]">
                    <PlayCircle className="w-3.5 h-3.5" />
                    <span>Watch Video Training</span>
                  </span>
                  {isDone ? (
                    <span className="flex items-center gap-1 text-emerald-700 font-medium text-[11px]">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Completed</span>
                    </span>
                  ) : (
                    <span className="text-[11px] text-slate-500 tabular-nums">
                      {doc.chapters.length} chapters
                    </span>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
};
