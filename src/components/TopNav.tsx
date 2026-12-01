import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import { PROFILE } from '../data/portfolio';

interface TopNavProps {
  onOpenCv: () => void;
  onNavigateHome?: () => void;
  isCaseStudy?: boolean;
}

const NAV_LINKS = [
  { label: 'Projects', href: '#projects' },
  { label: 'Toolkit', href: '#toolkit' },
  { label: 'Life', href: '#life' },
  { label: 'Interests', href: '#interests' },
  { label: 'Contact', href: '#contact' },
];

export function TopNav({ onOpenCv, onNavigateHome, isCaseStudy = false }: TopNavProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    setMobileOpen(false);
    if (isCaseStudy && onNavigateHome) {
      e.preventDefault();
      onNavigateHome();
      window.setTimeout(() => {
        const el = document.querySelector(href);
        el?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-[#FAFAFB]/95 border-b border-[#0D3B3E]/10 no-print">
      {/* Thin Warm Crest Gold & Berry Crimson accent line */}
      <div className="h-[3px] w-full flex">
        <div className="h-full w-2/3 bg-[#B03A5B]" />
        <div className="h-full w-1/3 bg-[#D4A843]" />
      </div>

      <div className="mx-auto max-w-6xl px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="/"
          onClick={(e) => {
            if (onNavigateHome) {
              e.preventDefault();
              onNavigateHome();
            }
          }}
          className="font-display text-lg font-bold tracking-tight text-[#0D3B3E] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B03A5B]"
        >
          {PROFILE.name}
        </a>

        {/* Zone 2: 5 concise single-line text links */}
        <nav aria-label="Primary navigation" className="hidden md:flex items-center gap-7">
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={(e) => handleLinkClick(e, item.href)}
              className="text-sm font-medium text-[#24343B] hover:text-[#B03A5B] transition-colors whitespace-nowrap shrink-0 underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B03A5B]"
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: 1 primary action + mobile menu button */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenCv}
            className="px-4 py-2 text-xs font-semibold tracking-wide text-white bg-[#0D3B3E] hover:bg-[#092B2E] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B03A5B]"
          >
            CV (PDF)
          </button>

          <button
            type="button"
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={mobileOpen}
            onClick={() => setMobileOpen((v) => !v)}
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-md border border-[#0D3B3E]/15 text-[#0D3B3E] hover:bg-white cursor-pointer"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="md:hidden border-t border-[#0D3B3E]/10 bg-white px-6 py-4 flex flex-col gap-3"
        >
          {NAV_LINKS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={(e) => handleLinkClick(e, item.href)}
              className="py-2 text-sm font-medium text-[#0D3B3E] hover:text-[#B03A5B] border-b border-[#0D3B3E]/5 last:border-none"
            >
              {item.label}
            </a>
          ))}
        </nav>
      )}
    </header>
  );
}
