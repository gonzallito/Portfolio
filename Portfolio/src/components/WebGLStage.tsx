import { useEffect, useRef, useState } from 'react';
import type { LifeMemory } from '../data/portfolio';
import { PortfolioStage } from '../scene/PortfolioStage';
import type { SectionWeights } from '../scene/math';

interface WebGLStageProps {
  weights: SectionWeights;
  reducedMotion: boolean;
  heroManualUnmask: boolean;
  onHeroMaskChange: (unmasked: boolean) => void;
  onSelectMemory: (memory: LifeMemory) => void;
  stageRef: React.MutableRefObject<PortfolioStage | null>;
}

export function WebGLStage({
  weights,
  reducedMotion,
  heroManualUnmask,
  onHeroMaskChange,
  onSelectMemory,
  stageRef,
}: WebGLStageProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [contextLost, setContextLost] = useState(false);

  const callbacksRef = useRef({ onHeroMaskChange, onSelectMemory });
  callbacksRef.current = { onHeroMaskChange, onSelectMemory };

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const stage = new PortfolioStage(
      container,
      {
        onHeroMaskChange: (unmasked) => callbacksRef.current.onHeroMaskChange(unmasked),
        onSelectMemory: (mem) => callbacksRef.current.onSelectMemory(mem),
        onContextLost: (lost) => setContextLost(lost),
      },
      reducedMotion,
    );

    stageRef.current = stage;

    const onResize = () => stage.resize();
    const onPointerMove = (e: PointerEvent) => {
      stage.handlePointerMove(e.clientX, e.clientY);
    };

    window.addEventListener('resize', onResize);
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    return () => {
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onPointerMove);
      stage.dispose();
      stageRef.current = null;
    };
    // Mount WebGLRenderer once
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    stageRef.current?.setSectionState(weights);
  }, [weights, stageRef]);

  useEffect(() => {
    stageRef.current?.setReducedMotion(reducedMotion);
  }, [reducedMotion, stageRef]);

  useEffect(() => {
    stageRef.current?.setHeroRevealOverride(heroManualUnmask);
  }, [heroManualUnmask, stageRef]);

  return (
    <>
      <div
        ref={mountRef}
        data-testid="webgl-stage"
        data-section={weights.activeSection}
        data-pose={weights.pose}
        aria-hidden="true"
        className="fixed inset-0 z-10 pointer-events-none"
      />
      {contextLost && (
        <div className="fixed bottom-4 right-4 z-40 rounded-lg border border-[#0D3B3E]/20 bg-white px-3 py-2 text-xs text-[#0D3B3E] shadow-sm">
          3D acceleration paused — static view active
        </div>
      )}
    </>
  );
}
