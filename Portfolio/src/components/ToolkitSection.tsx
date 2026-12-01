import { useState } from 'react';
import { TOOLKIT_GROUPS } from '../data/portfolio';

export function ToolkitSection() {
  const [activeId, setActiveId] = useState<string>(TOOLKIT_GROUPS[0].id);
  const activeGroup =
    TOOLKIT_GROUPS.find((g) => g.id === activeId) ?? TOOLKIT_GROUPS[0];

  return (
    <section
      id="toolkit"
      className="relative py-20 lg:py-28 pointer-events-none"
    >
      <div className="mx-auto max-w-6xl w-full px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
        {/* Left Column (45% = 5 cols): Open viewport space for Seated LEGO Builder at Workstation */}
        <div className="lg:col-span-5 h-[320px] sm:h-[380px] lg:h-[460px] flex items-end justify-center lg:justify-start pointer-events-none">
          <div className="pointer-events-auto mb-2 px-3.5 py-2 rounded-md bg-white/95 border border-[#0D3B3E]/12 shadow-sm">
            <p className="font-mono text-xs text-[#0D3B3E]">
              Workstation mode · Click any stack group to inspect usage
            </p>
          </div>
        </div>

        {/* Right Column (55% = 7 cols): Interactive Modular Toolkit */}
        <div className="lg:col-span-7 pointer-events-auto">
          <p className="font-mono text-xs font-medium text-[#B03A5B] mb-2">
            02. Technical Toolkit
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0D3B3E] mb-3">
            Built with Production-Tested Tools
          </h2>
          <p className="text-sm sm:text-base text-[#52636B] mb-8 max-w-xl">
            Every language and infrastructure choice ties directly to shipped systems—from low-latency Go tables to PyTorch multi-agent simulations.
          </p>

          {/* 4 Interactive Stack Categories */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {TOOLKIT_GROUPS.map((group) => {
              const isSelected = group.id === activeId;
              return (
                <button
                  key={group.id}
                  type="button"
                  onClick={() => setActiveId(group.id)}
                  onMouseEnter={() => setActiveId(group.id)}
                  aria-pressed={isSelected}
                  className={`text-left p-5 rounded-lg border transition-colors cursor-pointer bg-white ${
                    isSelected
                      ? 'border-[#B03A5B] ring-1 ring-[#B03A5B]/30 shadow-sm'
                      : 'border-[#0D3B3E]/14 hover:border-[#0D3B3E]/40'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <h3 className="font-display text-base font-bold text-[#0D3B3E]">
                      {group.title}
                    </h3>
                    <span
                      className={`font-mono text-xs tabular-nums ${
                        isSelected ? 'text-[#B03A5B] font-semibold' : 'text-[#52636B]'
                      }`}
                    >
                      {group.tools.length} tools
                    </span>
                  </div>

                  <p className="text-xs text-[#52636B] mb-3 leading-relaxed">
                    {group.subtitle}
                  </p>

                  {/* Clean square-radius interactive tool tags */}
                  <div className="flex flex-wrap gap-1.5">
                    {group.tools.map((tool) => (
                      <span
                        key={tool}
                        className={`px-2 py-0.5 rounded text-xs font-mono transition-colors ${
                          isSelected
                            ? 'bg-[#0D3B3E] text-white'
                            : 'bg-[#FAFAFB] text-[#0F2544] border border-[#0D3B3E]/12'
                        }`}
                      >
                        {tool}
                      </span>
                    ))}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Concise Project Application Context Panel */}
          <div
            data-testid="toolkit-context"
            className="mt-5 p-5 rounded-lg bg-white border border-[#0D3B3E]/14 shadow-sm"
          >
            <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
              <span className="font-display text-sm font-bold text-[#0D3B3E]">
                Applied in Practice — {activeGroup.title}
              </span>
              <span className="font-mono text-xs text-[#B03A5B]">
                {activeGroup.appliedProjects.join(' · ')}
              </span>
            </div>
            <p className="text-sm text-[#24343B] leading-relaxed">
              {activeGroup.projectContext}
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
