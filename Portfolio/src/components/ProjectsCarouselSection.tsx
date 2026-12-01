import { ArrowUpRight, ChevronLeft, ChevronRight, Code2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { PROJECTS, type ProjectCaseStudy } from '../data/portfolio';
import {
  computeCarouselCardTransform,
  getFrontCarouselIndex,
} from '../scene/math';

interface ProjectsCarouselSectionProps {
  onOpenCaseStudy: (slug: string) => void;
  reducedMotion: boolean;
}

export function ProjectsCarouselSection({
  onOpenCaseStudy,
  reducedMotion,
}: ProjectsCarouselSectionProps) {
  const total = PROJECTS.length;
  const stepRad = (Math.PI * 2) / total;

  const [angleRad, setAngleRad] = useState(0);
  const targetAngleRef = useRef(0);
  const currentAngleRef = useRef(0);
  const velocityRef = useRef(0);
  const draggingRef = useRef(false);
  const lastXRef = useRef(0);
  const dragDistanceRef = useRef(0);
  const rafRef = useRef(0);

  const [viewportWidth, setViewportWidth] = useState(1200);

  useEffect(() => {
    const updateWidth = () => setViewportWidth(window.innerWidth);
    updateWidth();
    window.addEventListener('resize', updateWidth);
    return () => window.removeEventListener('resize', updateWidth);
  }, []);

  // Smooth spring/inertia loop for cylinder rotation
  useEffect(() => {
    if (reducedMotion) {
      currentAngleRef.current = targetAngleRef.current;
      setAngleRad(targetAngleRef.current);
      return;
    }

    let active = true;
    let lastTime = performance.now();

    const tick = (now: number) => {
      if (!active) return;
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      if (!draggingRef.current) {
        if (Math.abs(velocityRef.current) > 0.01) {
          targetAngleRef.current += velocityRef.current * dt;
          velocityRef.current *= Math.exp(-5.5 * dt);
        } else {
          velocityRef.current = 0;
          // Snap gently to nearest card step
          const snapped = Math.round(targetAngleRef.current / stepRad) * stepRad;
          targetAngleRef.current += (snapped - targetAngleRef.current) * Math.min(1, dt * 8);
        }
      }

      const diff = targetAngleRef.current - currentAngleRef.current;
      if (Math.abs(diff) > 0.0005) {
        currentAngleRef.current += diff * Math.min(1, dt * 11);
        setAngleRad(currentAngleRef.current);
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      active = false;
      cancelAnimationFrame(rafRef.current);
    };
  }, [reducedMotion, stepRad]);

  const rotateBySteps = (deltaSteps: number) => {
    velocityRef.current = 0;
    const currentIndex = Math.round(-targetAngleRef.current / stepRad);
    const nextAngle = -(currentIndex + deltaSteps) * stepRad;
    targetAngleRef.current = nextAngle;
    if (reducedMotion) {
      currentAngleRef.current = nextAngle;
      setAngleRad(nextAngle);
    }
  };

  const snapToIndex = (idx: number) => {
    velocityRef.current = 0;
    const curIdx = getFrontCarouselIndex(total, targetAngleRef.current);
    let delta = idx - curIdx;
    if (delta > total / 2) delta -= total;
    if (delta < -total / 2) delta += total;
    targetAngleRef.current -= delta * stepRad;
    if (reducedMotion) {
      currentAngleRef.current = targetAngleRef.current;
      setAngleRad(targetAngleRef.current);
    }
  };

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('a, button')) return;
    draggingRef.current = true;
    lastXRef.current = e.clientX;
    dragDistanceRef.current = 0;
    velocityRef.current = 0;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    const dx = e.clientX - lastXRef.current;
    lastXRef.current = e.clientX;
    dragDistanceRef.current += Math.abs(dx);
    const deltaRad = dx * 0.0042;
    targetAngleRef.current += deltaRad;
    currentAngleRef.current = targetAngleRef.current;
    velocityRef.current = deltaRad * 26;
    setAngleRad(currentAngleRef.current);
  };

  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
  };

  const onWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY) && Math.abs(e.deltaX) > 4) {
      e.preventDefault();
      targetAngleRef.current -= e.deltaX * 0.0028;
      velocityRef.current = -e.deltaX * 0.025;
    }
  };

  const activeIndex = getFrontCarouselIndex(total, angleRad);
  const cylinderRadius = viewportWidth < 640 ? 250 : viewportWidth < 1024 ? 350 : 455;
  const cardWidth = viewportWidth < 640 ? 300 : 390;

  return (
    <section
      id="projects"
      className="relative py-20 lg:py-28 pointer-events-none overflow-hidden"
    >
      <div className="mx-auto max-w-6xl px-6">
        {/* Section Header (leaving top-right breathing room for companion LEGO figure) */}
        <div className="pointer-events-auto max-w-2xl mx-auto text-center mb-12">
          <p className="font-mono text-xs font-medium text-[#B03A5B] mb-2">
            01. Featured Systems & Research
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0D3B3E] mb-3">
            Selected Engineering Work
          </h2>
          <p className="text-sm sm:text-base text-[#52636B]">
            Drag the 3D cylinder carousel or use the arrows to inspect architecture, benchmarks, and trade-offs.
          </p>
        </div>

        {/* Interactive 3D Cylinder Carousel Stage */}
        <div
          data-testid="projects-carousel"
          data-active-index={activeIndex}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
          onWheel={onWheel}
          className="pointer-events-auto relative h-[480px] sm:h-[500px] perspective-1400 select-none cursor-grab active:cursor-grabbing flex items-center justify-center"
        >
          <div className="relative w-full h-full preserve-3d flex items-center justify-center">
            {PROJECTS.map((project, idx) => (
              <CarouselCard
                key={project.slug}
                project={project}
                transform={computeCarouselCardTransform(
                  idx,
                  total,
                  angleRad,
                  cylinderRadius,
                )}
                cardWidth={cardWidth}
                onSelect={() => {
                  if (dragDistanceRef.current > 10) return;
                  if (idx === activeIndex) {
                    onOpenCaseStudy(project.slug);
                  } else {
                    snapToIndex(idx);
                  }
                }}
                onOpenCaseStudy={onOpenCaseStudy}
              />
            ))}
          </div>
        </div>

        {/* Accessible Carousel Controls & Index Readout */}
        <div className="pointer-events-auto mt-6 flex flex-col sm:flex-row items-center justify-center gap-5">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => rotateBySteps(-1)}
              aria-label="Previous project"
              className="w-11 h-11 rounded-md border border-[#0D3B3E]/20 bg-white text-[#0D3B3E] hover:border-[#B03A5B] hover:text-[#B03A5B] inline-flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2 px-3 py-2 bg-white border border-[#0D3B3E]/12 rounded-md">
              {PROJECTS.map((proj, idx) => (
                <button
                  key={proj.slug}
                  type="button"
                  onClick={() => snapToIndex(idx)}
                  aria-label={`Select project ${idx + 1}: ${proj.shortTitle}`}
                  aria-current={idx === activeIndex ? 'true' : undefined}
                  className={`h-2 rounded-sm transition-all cursor-pointer ${
                    idx === activeIndex
                      ? 'w-6 bg-[#B03A5B]'
                      : 'w-2 bg-[#0D3B3E]/20 hover:bg-[#0D3B3E]/45'
                  }`}
                />
              ))}
            </div>

            <button
              type="button"
              onClick={() => rotateBySteps(1)}
              aria-label="Next project"
              className="w-11 h-11 rounded-md border border-[#0D3B3E]/20 bg-white text-[#0D3B3E] hover:border-[#B03A5B] hover:text-[#B03A5B] inline-flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>

          <span className="font-mono text-xs text-[#52636B] tabular-nums">
            {String(activeIndex + 1).padStart(2, '0')} / {String(total).padStart(2, '0')} ·{' '}
            {PROJECTS[activeIndex].shortTitle}
          </span>
        </div>
      </div>
    </section>
  );
}

interface CarouselCardProps {
  project: ProjectCaseStudy;
  transform: ReturnType<typeof computeCarouselCardTransform>;
  cardWidth: number;
  onSelect: () => void;
  onOpenCaseStudy: (slug: string) => void;
}

function CarouselCard({
  project,
  transform,
  cardWidth,
  onSelect,
  onOpenCaseStudy,
}: CarouselCardProps) {
  const { x, y, z, rotateYDeg, scale, opacity, zIndex, isFront } = transform;

  return (
    <article
      onClick={onSelect}
      style={{
        width: `${cardWidth}px`,
        transform: `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, ${z.toFixed(1)}px) rotateY(${rotateYDeg.toFixed(2)}deg) scale(${scale.toFixed(3)})`,
        opacity,
        zIndex,
      }}
      className={`absolute bg-white rounded-lg border-t-[3px] border-t-[#B03A5B] border border-[#0D3B3E]/12 shadow-md overflow-hidden transition-shadow ${
        isFront ? 'ring-1 ring-[#0D3B3E]/15 shadow-lg' : 'cursor-pointer'
      }`}
    >
      {/* Preview Image with zero-broken-image fallback */}
      <div className="relative h-44 bg-[#0D3B3E]/5 overflow-hidden">
        <img
          src={project.image}
          alt={project.title}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover"
          loading="lazy"
        />
      </div>

      <div className="p-5">
        <div className="flex items-center gap-2 text-xs text-[#52636B] mb-2">
          <span className="font-mono text-[#B03A5B] font-medium">{project.category}</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono tabular-nums">{project.year}</span>
        </div>

        <h3 className="font-display text-lg font-bold text-[#0D3B3E] leading-snug mb-2 line-clamp-2">
          {project.title}
        </h3>

        <p className="text-sm text-[#24343B] leading-relaxed mb-4 line-clamp-2">
          {project.summary}
        </p>

        {/* Clean unboxed monospace stack separators (no pill clutter) */}
        <p className="font-mono text-xs text-[#0F2544] mb-4 truncate">
          {project.techStack.join(' · ')}
        </p>

        <div className="flex items-center justify-between pt-3 border-t border-[#0D3B3E]/10">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpenCaseStudy(project.slug);
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md bg-[#0D3B3E] text-white text-xs font-semibold hover:bg-[#092B2E] transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <span>Case Study</span>
            <ArrowUpRight className="w-3.5 h-3.5" />
          </button>

          <a
            href={project.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => e.stopPropagation()}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0F2544] hover:text-[#B03A5B] transition-colors whitespace-nowrap shrink-0"
          >
            <Code2 className="w-3.5 h-3.5" />
            <span>GitHub</span>
          </a>
        </div>
      </div>
    </article>
  );
}
