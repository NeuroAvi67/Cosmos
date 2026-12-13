import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import { SEARCH_CATALOG, type SearchCatalogItem } from '../data/catalog';
import { filterCatalog } from '../utils/astronomyMath';

interface SearchModalProps {
  open: boolean;
  onClose: () => void;
  onSelectResult: (item: SearchCatalogItem) => void;
}

export function SearchModal({ open, onClose, onSelectResult }: SearchModalProps) {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  const results = useMemo(() => filterCatalog(SEARCH_CATALOG, query), [query]);

  useEffect(() => {
    if (open) {
      setQuery('');
      window.setTimeout(() => inputRef.current?.focus(), 40);
    }
  }, [open]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Search Cosmic Destinations"
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/75 px-4 pt-16 sm:pt-24"
      onClick={onClose}
    >
      <div
        className="cosmos-panel-elevated w-full max-w-xl overflow-hidden rounded-xl shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-slate-800 px-4 py-3">
          <Search className="h-4 w-4 text-sky-400 shrink-0" />
          <label htmlFor="cosmos-search-input" className="sr-only">
            Search planets, nebulae, black holes, galaxies, and deep space objects
          </label>
          <input
            ref={inputRef}
            id="cosmos-search-input"
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search Saturn, Orion, M87*, Spiral Galaxy, TRAPPIST-1..."
            className="w-full bg-transparent text-sm text-slate-100 placeholder-slate-400 focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Close search"
            className="inline-flex min-h-[34px] min-w-[34px] cursor-pointer items-center justify-center rounded-md text-slate-400 hover:bg-slate-800 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="cosmos-scrollbar max-h-[60vh] divide-y divide-slate-800/70 overflow-y-auto">
          {results.length === 0 ? (
            <p className="px-4 py-8 text-center text-sm text-slate-400">
              No matching celestial destinations found.
            </p>
          ) : (
            results.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectResult(item);
                  onClose();
                }}
                className="flex w-full cursor-pointer items-center justify-between gap-4 px-4 py-3 text-left transition-colors hover:bg-sky-500/10"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 text-xs text-sky-300">
                    <span>{item.category}</span>
                  </div>
                  <p className="mt-0.5 truncate text-sm font-semibold text-slate-100">
                    {item.name}
                  </p>
                  <p className="mt-0.5 truncate text-xs text-slate-400">{item.description}</p>
                </div>
                <ArrowRight className="h-4 w-4 text-slate-400 shrink-0" />
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
