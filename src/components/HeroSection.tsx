import { ArrowDownRight, Eye, EyeOff } from 'lucide-react';
import { PROFILE } from '../data/portfolio';

interface HeroSectionProps {
  unmasked: boolean;
  onToggleUnmask: () => void;
  onHeadHitAreaClick: (clientX: number, clientY: number) => void;
}

export function HeroSection({
  unmasked,
  onToggleUnmask,
  onHeadHitAreaClick,
}: HeroSectionProps) {
  return (
    <section
      id="hero"
      className="relative min-h-[calc(100vh-4.25rem)] flex items-center pointer-events-none"
    >
      <div className="mx-auto max-w-6xl w-full px-6 py-8 lg:py-16 grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
        {/* Left Column: High-signal positioning & CTAs */}
        <div className="pointer-events-auto max-w-xl bg-[#FAFAFB] md:bg-transparent p-4 sm:p-5 md:p-0 rounded-xl border border-[#0D3B3E]/10 md:border-none">
          <div className="flex items-center gap-3 mb-5">
            <span className="inline-block w-8 h-[2px] bg-[#D4A843] shrink-0" aria-hidden="true" />
            <p className="font-mono text-xs font-medium text-[#0D3B3E] leading-relaxed">
              {PROFILE.roleStatus}
            </p>
          </div>

          <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-extrabold tracking-tight text-[#0D3B3E] leading-[1.08] mb-6">
            {PROFILE.headline}
          </h1>

          <p className="text-base sm:text-lg text-[#24343B] leading-relaxed mb-8">
            {PROFILE.subheadline}
          </p>

          <div className="flex flex-wrap items-center gap-4">
            <a
              href="#projects"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-md bg-[#0D3B3E] text-white text-sm font-semibold hover:bg-[#092B2E] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B03A5B]"
            >
              <span>Explore Projects</span>
              <ArrowDownRight className="w-4 h-4" />
            </a>

            <a
              href="#contact"
              className="inline-flex items-center px-6 py-3 rounded-md border border-[#0F2544] text-[#0F2544] text-sm font-semibold hover:bg-[#0F2544] hover:text-white transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B03A5B]"
            >
              Get in Touch
            </a>
          </div>

          {/* Grounded engineering highlights strip */}
          <dl className="mt-12 pt-6 border-t border-[#0D3B3E]/12 grid grid-cols-3 gap-6 max-w-md">
            <div>
              <dt className="text-xs text-[#52636B]">Education</dt>
              <dd className="font-display text-sm font-bold text-[#0D3B3E] mt-1">
                M.Sc. FEUP
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#52636B]">Focus</dt>
              <dd className="font-display text-sm font-bold text-[#0D3B3E] mt-1">
                SWE & Data
              </dd>
            </div>
            <div>
              <dt className="text-xs text-[#52636B]">Base</dt>
              <dd className="font-display text-sm font-bold text-[#0D3B3E] mt-1">
                Porto, PT
              </dd>
            </div>
          </dl>
        </div>

        {/* Right Column: Interactive Stage Window for Standing LEGO Minifigure + Liquid Reveal */}
        <div className="relative h-[400px] sm:h-[460px] md:h-[540px] flex flex-col items-center justify-end pointer-events-none">
          {/* Transparent tap/click area positioned over the LEGO head for touch & pointer */}
          <button
            type="button"
            aria-label="Hover or tap LEGO head to unmask Gonçalo's portrait"
            onClick={(e) => {
              onHeadHitAreaClick(e.clientX, e.clientY);
              onToggleUnmask();
            }}
            className="pointer-events-auto w-44 h-44 mb-auto mt-10 rounded-full cursor-pointer bg-transparent focus-visible:outline-2 focus-visible:outline-dashed focus-visible:outline-[#B03A5B]"
          />

          <div className="pointer-events-auto flex items-center gap-3 px-4 py-2 rounded-md bg-white border border-[#0D3B3E]/12 shadow-sm">
            <span className="font-mono text-xs text-[#52636B]">
              {unmasked ? 'Portrait unmasked' : 'Hover face to unmask'}
            </span>
            <button
              type="button"
              onClick={onToggleUnmask}
              aria-pressed={unmasked}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B03A5B] hover:text-[#0D3B3E] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {unmasked ? (
                <>
                  <EyeOff className="w-3.5 h-3.5" />
                  <span>Mask</span>
                </>
              ) : (
                <>
                  <Eye className="w-3.5 h-3.5" />
                  <span>Unmask</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
