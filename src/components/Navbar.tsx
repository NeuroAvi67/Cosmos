import { useState } from 'react';
import { Menu, Search, X } from 'lucide-react';
import type { DestinationId } from '../data/solarSystemData';
import { DESTINATION_NAV_ITEMS } from '../data/catalog';

interface NavbarProps {
  activeDestination: DestinationId;
  onSelectDestination: (dest: DestinationId) => void;
  onOpenSearch: () => void;
}

export function Navbar({
  activeDestination,
  onSelectDestination,
  onOpenSearch,
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSelect = (dest: DestinationId) => {
    onSelectDestination(dest);
    setMobileMenuOpen(false);
  };

  return (
    <header className="pointer-events-auto fixed inset-x-0 top-0 z-30 border-b border-slate-800/70 bg-[#04060D]/90">
      <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-4 px-4 sm:gap-8 sm:px-6">
        {/* Zone 1: Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleSelect('home')}
          className="font-display cursor-pointer text-base font-semibold tracking-[0.22em] text-slate-100 transition-colors hover:text-sky-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 whitespace-nowrap shrink-0"
        >
          COSMOS
        </button>

        {/* Zone 2: Primary Navigation Links */}
        <nav
          aria-label="Cosmic Destinations"
          className="hidden items-center gap-5 md:flex lg:gap-7"
        >
          {DESTINATION_NAV_ITEMS.map((item) => {
            const active = activeDestination === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                aria-current={active ? 'page' : undefined}
                className={`cursor-pointer border-b-2 py-1 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-sky-400 whitespace-nowrap shrink-0 ${
                  active
                    ? 'border-sky-400 text-sky-300'
                    : 'border-transparent text-slate-300 hover:border-slate-500 hover:text-white'
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Search Action + Mobile Toggle */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenSearch}
            aria-label="Search destinations"
            className="inline-flex min-h-[38px] cursor-pointer items-center gap-2 rounded-lg border border-slate-700/80 bg-slate-900/80 px-3 py-1.5 text-xs font-medium text-slate-200 transition-colors hover:border-sky-400/60 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400 whitespace-nowrap shrink-0"
          >
            <Search className="h-3.5 w-3.5 text-sky-400" />
            <span className="hidden sm:inline">Search</span>
            <kbd className="hidden rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[10px] text-slate-400 lg:inline">
              /
            </kbd>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            aria-expanded={mobileMenuOpen}
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="inline-flex min-h-[40px] min-w-[40px] cursor-pointer items-center justify-center rounded-lg border border-slate-700/80 bg-slate-900/80 text-slate-200 md:hidden"
          >
            {mobileMenuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <nav
          aria-label="Mobile Cosmic Destinations"
          className="border-t border-slate-800 bg-[#060913] px-4 py-3 md:hidden"
        >
          <div className="grid grid-cols-2 gap-2">
            {DESTINATION_NAV_ITEMS.map((item) => {
              const active = activeDestination === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleSelect(item.id)}
                  aria-current={active ? 'page' : undefined}
                  className={`flex min-h-[44px] cursor-pointer items-center justify-between rounded-lg border px-3 py-2 text-left text-sm font-medium transition-colors ${
                    active
                      ? 'border-sky-400/60 bg-sky-500/15 text-sky-200'
                      : 'border-slate-800 bg-slate-900/60 text-slate-300 hover:text-white'
                  }`}
                >
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </div>
        </nav>
      )}
    </header>
  );
}
