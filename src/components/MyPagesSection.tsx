import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, FileText, UserCheck } from 'lucide-react';
import { PageGuide } from '../types/portal';

interface MyPagesSectionProps {
  pages: PageGuide[];
  searchQuery: string;
  onSelectPage: (page: PageGuide) => void;
}

export const MyPagesSection: React.FC<MyPagesSectionProps> = ({
  pages,
  searchQuery,
  onSelectPage,
}) => {
  const [pageIdx, setPageIdx] = useState(1);

  const filteredPages = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return pages;
    return pages.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.department.toLowerCase().includes(q) ||
        p.summary.toLowerCase().includes(q)
    );
  }, [pages, searchQuery]);

  const pageSize = 12;
  const totalPages = Math.max(1, Math.ceil(filteredPages.length / pageSize));
  const safePage = Math.min(pageIdx, totalPages);
  const visiblePages = filteredPages.slice((safePage - 1) * pageSize, safePage * pageSize);

  return (
    <section
      id="pages-section"
      className="bg-white rounded-md border border-slate-200/80 p-5 shadow-xs"
    >
      <div className="flex items-center justify-between gap-4 mb-5">
        <div className="flex items-center gap-2.5">
          <span className="w-7 h-7 rounded bg-[#F8ECF4] text-[#B8007E] flex items-center justify-center shrink-0">
            <UserCheck className="w-4 h-4" />
          </span>
          <h2 className="text-base font-semibold text-[#1F1D2B]">My Pages</h2>
        </div>
        {searchQuery && (
          <span className="text-xs text-slate-500 tabular-nums">
            Showing {filteredPages.length} of {pages.length} pages
          </span>
        )}
      </div>

      {visiblePages.length === 0 ? (
        <div className="py-10 text-center text-sm text-slate-500 border border-dashed border-slate-200 rounded">
          No pages match "{searchQuery}".
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-x-5 gap-y-5">
          {visiblePages.map((pg) => (
            <button
              key={pg.id}
              type="button"
              onClick={() => onSelectPage(pg)}
              className="flex items-start gap-3 text-left group rounded p-1 -m-1 hover:bg-[#F8ECF4]/50 transition-colors"
            >
              <span className="w-9 h-9 rounded bg-[#B8007E] group-hover:bg-[#990068] text-white flex items-center justify-center shrink-0 transition-colors mt-0.5">
                <FileText className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <p className="text-xs font-semibold text-[#1F1D2B] group-hover:text-[#B8007E] leading-snug line-clamp-2">
                  {pg.title}
                </p>
                <p className="text-[11px] font-medium text-[#B8007E] mt-0.5 truncate">
                  {pg.department}
                </p>
                <p className="text-[11px] text-slate-700 mt-0.5 tabular-nums truncate">
                  <span className="font-medium">{pg.author}</span>{' '}
                  <span className="text-[#B8007E]">{pg.date}</span>
                </p>
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Pagination */}
      <div className="flex items-center justify-center gap-2 mt-6 text-xs tabular-nums">
        <button
          type="button"
          onClick={() => setPageIdx((p) => Math.max(1, p - 1))}
          disabled={safePage <= 1}
          className="p-1 text-slate-400 hover:text-[#B8007E] disabled:opacity-30"
          aria-label="Previous pages"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
        </button>

        {Array.from({ length: totalPages }).map((_, idx) => {
          const num = idx + 1;
          const active = safePage === num;
          return (
            <button
              key={num}
              type="button"
              onClick={() => setPageIdx(num)}
              className={`w-6 h-6 rounded border text-[11px] font-medium transition-colors ${
                active
                  ? 'bg-[#F8ECF4] border-[#B8007E] text-[#B8007E]'
                  : 'border-transparent text-slate-600 hover:text-[#B8007E]'
              }`}
            >
              {num}
            </button>
          );
        })}

        <button
          type="button"
          onClick={() => setPageIdx((p) => Math.min(totalPages, p + 1))}
          disabled={safePage >= totalPages}
          className="p-1 text-slate-400 hover:text-[#B8007E] disabled:opacity-30"
          aria-label="Next pages"
        >
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </section>
  );
};
