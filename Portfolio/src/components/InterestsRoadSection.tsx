import { INTEREST_CHECKPOINTS } from '../data/portfolio';
import { computeRoadCheckpointState } from '../scene/math';

interface InterestsRoadSectionProps {
  roadProgress: number;
}

export function InterestsRoadSection({ roadProgress }: InterestsRoadSectionProps) {
  const { activeIndex, illuminations } = computeRoadCheckpointState(
    roadProgress,
    INTEREST_CHECKPOINTS.length,
  );

  return (
    <section
      id="interests"
      className="relative py-24 lg:py-32 pointer-events-none"
    >
      <div className="mx-auto max-w-6xl px-6">
        {/* Section Header */}
        <div
          className="pointer-events-auto max-w-xl mx-auto text-center mb-16 p-5 rounded-xl"
          style={{
            background:
              'radial-gradient(ellipse at center, rgba(250,250,251,0.95) 0%, rgba(250,250,251,0.75) 75%, rgba(250,250,251,0) 100%)',
          }}
        >
          <p className="font-mono text-xs font-medium text-[#B03A5B] mb-2">
            04. Beyond the Screen
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0D3B3E] mb-3">
            The Interests Track
          </h2>
          <p className="text-sm sm:text-base text-[#52636B]">
            Five checkpoints that shape how I think about probability, rhythm, storytelling, and pattern recognition.
          </p>
        </div>

        {/* 5 Alternating Left & Right Checkpoint Cards Flanking the Center 3D Pine-Green Slide */}
        <div className="space-y-12 lg:space-y-20">
          {INTEREST_CHECKPOINTS.map((cp, idx) => {
            const glow = illuminations[idx] ?? 0;
            const isActive = idx === activeIndex || glow > 0.45;
            const isLeft = cp.side === 'left';

            return (
              <div
                key={cp.id}
                data-testid={`road-checkpoint-${idx}`}
                data-active={isActive ? 'true' : 'false'}
                className="grid grid-cols-1 lg:grid-cols-12 items-center gap-6"
              >
                <div
                  className={`pointer-events-auto lg:col-span-4 ${
                    isLeft ? 'lg:col-start-1' : 'lg:col-start-9'
                  }`}
                >
                  <article
                    className={`rounded-lg bg-white p-6 transition-all duration-300 border ${
                      isActive
                        ? 'border-[#B03A5B] shadow-lg ring-1 ring-[#D4A843]/50 translate-y-0'
                        : 'border-[#0D3B3E]/14 shadow-xs opacity-85'
                    }`}
                  >
                    {/* Gold / Crimson top accent rule */}
                    <div className="flex items-center justify-between mb-3 pb-2 border-b border-[#0D3B3E]/10">
                      <span className="font-mono text-xs font-semibold text-[#D4A843] tabular-nums">
                        Checkpoint {cp.index}
                      </span>
                      <span
                        className={`font-mono text-xs ${
                          isActive ? 'text-[#B03A5B] font-semibold' : 'text-[#52636B]'
                        }`}
                      >
                        {isActive ? 'Active' : 'Upcoming'}
                      </span>
                    </div>

                    <h3 className="font-display text-xl font-bold text-[#0D3B3E] mb-1">
                      {cp.title}
                    </h3>
                    <p className="text-xs font-medium text-[#0F2544] mb-3">
                      {cp.subtitle}
                    </p>
                    <p className="text-sm text-[#24343B] leading-relaxed mb-4">
                      {cp.description}
                    </p>

                    <p className="font-mono text-xs text-[#52636B]">
                      {cp.highlights.join(' · ')}
                    </p>
                  </article>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
