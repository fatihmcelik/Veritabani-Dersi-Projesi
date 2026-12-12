import { ChevronLeft, ChevronRight } from 'lucide-react';

export default function Pagination({ currentPage, totalItems, pageSize = 15, onPageChange }) {
  const totalPages = Math.ceil(totalItems / pageSize);
  if (totalPages <= 1) return null;

  const start = (currentPage - 1) * pageSize + 1;
  const end = Math.min(currentPage * pageSize, totalItems);

  const getPageNumbers = () => {
    const pages = [];
    const maxVisible = 5;
    let startPage = Math.max(1, currentPage - 2);
    let endPage = Math.min(totalPages, startPage + maxVisible - 1);
    if (endPage - startPage + 1 < maxVisible) {
      startPage = Math.max(1, endPage - maxVisible + 1);
    }
    for (let i = startPage; i <= endPage; i++) {
      pages.push(i);
    }
    return pages;
  };

  return (
    <div className="px-4 py-3.5 border-t border-cream bg-ivory/40 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-navy/70">
      <span>
        Toplam <strong className="text-navy">{totalItems}</strong> kayıttan{' '}
        <strong className="text-navy">
          {start}–{end}
        </strong>{' '}
        arası gösteriliyor
      </span>

      <div className="flex items-center gap-1">
        <button
          type="button"
          disabled={currentPage === 1}
          onClick={() => onPageChange(currentPage - 1)}
          className="p-1.5 rounded-lg border border-navy/15 bg-white hover:bg-cream disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
          aria-label="Önceki sayfa"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>

        {getPageNumbers().map((page) => (
          <button
            key={page}
            type="button"
            onClick={() => onPageChange(page)}
            className={`min-w-8 h-8 px-2 rounded-lg font-medium transition-colors cursor-pointer ${
              page === currentPage
                ? 'bg-navy text-ivory'
                : 'bg-white border border-navy/15 text-navy hover:bg-cream'
            }`}
          >
            {page}
          </button>
        ))}

        <button
          type="button"
          disabled={currentPage === totalPages}
          onClick={() => onPageChange(currentPage + 1)}
          className="p-1.5 rounded-lg border border-navy/15 bg-white hover:bg-cream disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
          aria-label="Sonraki sayfa"
        >
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}