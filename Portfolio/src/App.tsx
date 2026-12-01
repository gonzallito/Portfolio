import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ContactFooterSection } from './components/ContactFooterSection';
import { CvModal } from './components/CvModal';
import { HeroSection } from './components/HeroSection';
import { InterestsRoadSection } from './components/InterestsRoadSection';
import { LifeSpiralSection } from './components/LifeSpiralSection';
import { ProjectCaseStudyPage } from './components/ProjectCaseStudyPage';
import { ProjectsCarouselSection } from './components/ProjectsCarouselSection';
import { ToolkitSection } from './components/ToolkitSection';
import { TopNav } from './components/TopNav';
import { WebGLStage } from './components/WebGLStage';
import type { LifeMemory } from './data/portfolio';
import type { PortfolioStage } from './scene/PortfolioStage';
import {
  computeSectionWeights,
  type SectionBounds,
  type SectionWeights,
} from './scene/math';

gsap.registerPlugin(ScrollTrigger);

function getProjectSlugFromPath(pathname: string): string | null {
  const match = pathname.match(/^\/projects\/([^/]+)\/?$/);
  return match ? decodeURIComponent(match[1]) : null;
}

export default function App() {
  const [pathname, setPathname] = useState(() => window.location.pathname);
  const [cvOpen, setCvOpen] = useState(false);
  const [heroUnmasked, setHeroUnmasked] = useState(false);
  const [heroManualUnmask, setHeroManualUnmask] = useState(false);
  const [selectedMemory, setSelectedMemory] = useState<LifeMemory | null>(null);
  const [reducedMotion, setReducedMotion] = useState(false);

  const stageRef = useRef<PortfolioStage | null>(null);

  const [weights, setWeights] = useState<SectionWeights>({
    activeSection: 0,
    pose: 'hero',
    heroProgress: 0,
    projectsProgress: 0,
    toolkitProgress: 0,
    lifeProgress: 0,
    roadProgress: 0,
    contactProgress: 0,
  });

  const activeSlug = getProjectSlugFromPath(pathname);

  // Reduced motion media query listener
  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  // Browser back/forward navigation
  useEffect(() => {
    const onPopState = () => {
      setPathname(window.location.pathname);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  const navigateTo = useCallback((nextPath: string) => {
    if (window.location.pathname !== nextPath) {
      window.history.pushState({}, '', nextPath);
      setPathname(nextPath);
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  // Lenis smooth scroll + GSAP ScrollTrigger choreography on main landing page
  useEffect(() => {
    if (activeSlug) return;

    const sectionIds = ['hero', 'projects', 'toolkit', 'life', 'interests', 'contact'];
    const measureAndSync = () => {
      const bounds: SectionBounds[] = sectionIds.map((id) => {
        const el = document.getElementById(id);
        if (!el) return { top: 0, height: 900 };
        const rect = el.getBoundingClientRect();
        return {
          top: rect.top + window.scrollY,
          height: rect.height,
        };
      });
      const next = computeSectionWeights(window.scrollY, window.innerHeight, bounds);
      setWeights((prev) => {
        if (
          prev.activeSection === next.activeSection &&
          Math.abs(prev.lifeProgress - next.lifeProgress) < 0.005 &&
          Math.abs(prev.roadProgress - next.roadProgress) < 0.005
        ) {
          return prev;
        }
        return next;
      });
      stageRef.current?.setSectionState(next);
    };

    measureAndSync();

    let lenis: Lenis | null = null;
    let tickerCallback: ((time: number) => void) | null = null;

    if (!reducedMotion) {
      lenis = new Lenis({
        duration: 1.05,
        smoothWheel: true,
        wheelMultiplier: 0.95,
      });
      lenis.on('scroll', () => {
        ScrollTrigger.update();
        measureAndSync();
      });

      tickerCallback = (time: number) => {
        lenis?.raf(time * 1000);
      };
      gsap.ticker.add(tickerCallback);
      gsap.ticker.lagSmoothing(0);
    }

    window.addEventListener('scroll', measureAndSync, { passive: true });
    window.addEventListener('resize', measureAndSync);

    return () => {
      window.removeEventListener('scroll', measureAndSync);
      window.removeEventListener('resize', measureAndSync);
      if (tickerCallback) {
        gsap.ticker.remove(tickerCallback);
      }
      lenis?.destroy();
    };
  }, [activeSlug, reducedMotion]);

  if (activeSlug) {
    return (
      <>
        <TopNav
          isCaseStudy
          onOpenCv={() => setCvOpen(true)}
          onNavigateHome={() => navigateTo('/')}
        />
        <ProjectCaseStudyPage
          slug={activeSlug}
          onBackHome={() => navigateTo('/')}
          onOpenProject={(slug) => navigateTo(`/projects/${encodeURIComponent(slug)}`)}
        />
        <CvModal open={cvOpen} onClose={() => setCvOpen(false)} />
      </>
    );
  }

  return (
    <div className="relative min-h-screen bg-[#FAFAFB]">
      {/* Single persistent full-screen WebGL canvas */}
      <WebGLStage
        weights={weights}
        reducedMotion={reducedMotion}
        heroManualUnmask={heroManualUnmask}
        onHeroMaskChange={setHeroUnmasked}
        onSelectMemory={(mem) => setSelectedMemory(mem)}
        stageRef={stageRef}
      />

      <TopNav
        onOpenCv={() => setCvOpen(true)}
        onNavigateHome={() => navigateTo('/')}
      />

      <main className="relative z-20 pointer-events-none">
        <HeroSection
          unmasked={heroUnmasked || heroManualUnmask}
          onToggleUnmask={() => setHeroManualUnmask((v) => !v)}
          onHeadHitAreaClick={(x, y) => {
            stageRef.current?.handlePointerMove(x, y);
          }}
        />

        <ProjectsCarouselSection
          reducedMotion={reducedMotion}
          onOpenCaseStudy={(slug) => navigateTo(`/projects/${encodeURIComponent(slug)}`)}
        />

        <ToolkitSection />

        <LifeSpiralSection
          selectedMemory={selectedMemory}
          onSelectMemory={setSelectedMemory}
          onSpiralDrag={(delta) => stageRef.current?.addSpiralDrag(delta)}
          onCanvasClick={(x, y) => {
            stageRef.current?.handlePointerClick(x, y);
          }}
        />

        <InterestsRoadSection roadProgress={weights.roadProgress} />

        <ContactFooterSection onOpenCv={() => setCvOpen(true)} />
      </main>

      <CvModal open={cvOpen} onClose={() => setCvOpen(false)} />
    </div>
  );
}
