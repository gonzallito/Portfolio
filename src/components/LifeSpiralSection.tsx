import { Calendar, MapPin, MoveHorizontal, X } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { LIFE_MEMORIES, type LifeMemory } from '../data/portfolio';

interface LifeSpiralSectionProps {
  selectedMemory: LifeMemory | null;
  onSelectMemory: (memory: LifeMemory | null) => void;
  onSpiralDrag: (deltaRad: number) => void;
  onCanvasClick: (clientX: number, clientY: number) => void;
}

export function LifeSpiralSection({
  selectedMemory,
  onSelectMemory,
  onSpiralDrag,
  onCanvasClick,
}: LifeSpiralSectionProps) {
  const draggingRef = useRef(false);
  const lastXRef = useRef(0);
  const movedRef = useRef(0);

  useEffect(() => {
    if (!selectedMemory) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onSelectMemory(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedMemory, onSelectMemory]);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button, a')) return;
    draggingRef.current = true;
    lastXRef.current = e.clientX;
    movedRef.current = 0;
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    const dx = e.clientX - lastXRef.current;
    lastXRef.current = e.clientX;
    movedRef.current += Math.abs(dx);
    onSpiralDrag(dx * 0.0065);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    if (movedRef.current < 8) {
      onCanvasClick(e.clientX, e.clientY);
    }
  };

  return (
    <section
      id="life"
      className="relative min-h-[210vh] pointer-events-none"
    >
      {/* Full-viewport sticky stage */}
      <div className="sticky top-16 h-[calc(100vh-4rem)] flex flex-col justify-between overflow-hidden pointer-events-none">
        {/* Solid-to-soft #FAFAFB legibility header so orbiting frames never ghost behind text */}
        <div
          className="pointer-events-auto relative z-30 pt-5 pb-4 px-6 text-center bg-[#FAFAFB]/95 border-b border-[#0D3B3E]/8"
        >
          <p className="font-mono text-xs font-medium text-[#B03A5B] mb-1">
            03. Life & Memories
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#0D3B3E] mb-1.5">
            Orbiting Chapters Outside the IDE
          </h2>
          <p className="text-xs sm:text-sm text-[#52636B] inline-flex items-center gap-2">
            <MoveHorizontal className="w-4 h-4 text-[#D4A843]" />
            <span>Scroll or drag horizontally to spin the spiral · Click any frame to inspect</span>
          </p>
        </div>

        {/* Interactive drag & click hit zone over the 3D helical spiral */}
        <div
          data-testid="spiral-drag-zone"
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="pointer-events-auto flex-1 w-full cursor-grab active:cursor-grabbing"
        />

        {/* Accessible bottom memory index bar (supports keyboard & reduced-motion users) */}
        <div className="pointer-events-auto relative z-30 pb-4 pt-3 px-4 bg-[#FAFAFB]/95 border-t border-[#0D3B3E]/8">
          <div className="mx-auto max-w-5xl flex flex-wrap items-center justify-center gap-2">
            {LIFE_MEMORIES.map((mem) => (
              <button
                key={mem.id}
                type="button"
                onClick={() => onSelectMemory(mem)}
                className="px-3 py-1.5 rounded-md bg-white border border-[#0D3B3E]/15 hover:border-[#B03A5B] text-xs font-medium text-[#0D3B3E] hover:text-[#B03A5B] transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-xs"
              >
                {mem.title}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Lightbox Modal for Selected Memory */}
      {selectedMemory && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="memory-dialog-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F2544]/75 pointer-events-auto"
          onClick={() => onSelectMemory(null)}
        >
          <div
            className="relative w-full max-w-lg rounded-xl bg-white border border-[#0D3B3E]/15 shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Top Berry Crimson + Gold stripe */}
            <div className="h-1 w-full flex">
              <div className="w-2/3 bg-[#B03A5B]" />
              <div className="w-1/3 bg-[#D4A843]" />
            </div>

            <button
              type="button"
              onClick={() => onSelectMemory(null)}
              aria-label="Close memory lightbox"
              className="absolute top-4 right-4 w-9 h-9 rounded-md bg-white border border-[#0D3B3E]/15 text-[#0D3B3E] hover:text-[#B03A5B] inline-flex items-center justify-center cursor-pointer z-10"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Editorial Visual Preview */}
            <MemoryLightboxPreview memory={selectedMemory} />

            <div className="p-6">
              <div className="flex flex-wrap items-center gap-4 text-xs font-mono text-[#52636B] mb-2">
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5 text-[#B03A5B]" />
                  <span>{selectedMemory.date}</span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#0D3B3E]" />
                  <span>{selectedMemory.location}</span>
                </span>
              </div>

              <h3
                id="memory-dialog-title"
                className="font-display text-xl font-bold text-[#0D3B3E] mb-2"
              >
                {selectedMemory.title}
              </h3>

              <p className="text-sm text-[#24343B] leading-relaxed">
                {selectedMemory.caption}
              </p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}

function MemoryLightboxPreview({ memory }: { memory: LifeMemory }) {
  if (memory.imageUrl) {
    return (
      <div className="h-64 w-full bg-[#0D3B3E]/10 overflow-hidden">
        <img
          src={memory.imageUrl}
          alt={memory.title}
          referrerPolicy="no-referrer"
          className="w-full h-full object-cover"
        />
      </div>
    );
  }

  return (
    <div
      className="h-56 w-full flex flex-col justify-end p-6 relative overflow-hidden"
      style={{
        background: `linear-gradient(135deg, ${memory.palette[0]} 0%, ${memory.palette[1]} 65%, ${memory.palette[2]} 100%)`,
      }}
    >
      <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/15 to-transparent" />
      <div className="relative z-10">
        <span className="font-mono text-xs text-[#FAFAFB]/85">
          {memory.location}
        </span>
        <p className="font-display text-2xl font-bold text-white mt-0.5">
          {memory.title}
        </p>
      </div>
    </div>
  );
}
