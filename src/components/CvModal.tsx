import { Download, Printer, X } from 'lucide-react';
import { useEffect } from 'react';
import { PROFILE, PROJECTS, TOOLKIT_GROUPS } from '../data/portfolio';

interface CvModalProps {
  open: boolean;
  onClose: () => void;
}

export function CvModal({ open, onClose }: CvModalProps) {
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  const handleDownloadSummary = () => {
    const text = [
      `${PROFILE.name} — Curriculum Vitae`,
      `${PROFILE.roleStatus}`,
      `Email: ${PROFILE.email} | Location: ${PROFILE.location}`,
      `GitHub: ${PROFILE.githubUrl} | LinkedIn: ${PROFILE.linkedinUrl}`,
      '',
      'EDUCATION',
      'M.Sc. in Informatics & Computing Engineering (FEUP, University of Porto) — 2026',
      'Thesis: Multi-Agent Reinforcement Learning for Integrated People-and-Goods Urban Transport',
      '',
      'TECHNICAL TOOLKIT',
      ...TOOLKIT_GROUPS.map((g) => `- ${g.title}: ${g.tools.join(', ')}`),
      '',
      'SELECTED ENGINEERING PROJECTS',
      ...PROJECTS.map((p) => `- ${p.title} (${p.year}): ${p.summary}`),
    ].join('\n');

    const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'Goncalo_Ferreira_CV.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="cv-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0F2544]/70"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl max-h-[88vh] overflow-y-auto rounded-xl bg-white border border-[#0D3B3E]/15 shadow-2xl p-6 sm:p-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 pb-5 border-b border-[#0D3B3E]/12">
          <div>
            <p className="font-mono text-xs text-[#B03A5B] mb-1">Curriculum Vitae</p>
            <h2 id="cv-modal-title" className="font-display text-2xl font-bold text-[#0D3B3E]">
              {PROFILE.name}
            </h2>
            <p className="text-xs text-[#52636B] mt-1">
              {PROFILE.location} · {PROFILE.email}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close CV preview"
            className="w-9 h-9 rounded-md border border-[#0D3B3E]/15 text-[#0D3B3E] hover:text-[#B03A5B] inline-flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="mt-6 space-y-6 text-sm text-[#24343B]">
          <section>
            <h3 className="font-display text-xs font-bold uppercase tracking-wider text-[#0D3B3E] mb-2">
              Education
            </h3>
            <p className="font-semibold text-[#0D3B3E]">
              Master of Science in Informatics &amp; Computing Engineering — FEUP
            </p>
            <p className="text-xs text-[#52636B] mt-0.5">
              University of Porto · Thesis on Multi-Agent RL &amp; OR-Tools for Integrated Urban Transport
            </p>
          </section>

          <section>
            <h3 className="font-display text-xs font-bold uppercase tracking-wider text-[#0D3B3E] mb-2">
              Technical Stack
            </h3>
            <div className="space-y-1.5">
              {TOOLKIT_GROUPS.map((g) => (
                <p key={g.id}>
                  <span className="font-semibold text-[#0D3B3E]">{g.title}: </span>
                  <span className="font-mono text-xs">{g.tools.join(', ')}</span>
                </p>
              ))}
            </div>
          </section>

          <section>
            <h3 className="font-display text-xs font-bold uppercase tracking-wider text-[#0D3B3E] mb-2">
              Selected Projects
            </h3>
            <ul className="space-y-2.5">
              {PROJECTS.map((p) => (
                <li key={p.slug}>
                  <p className="font-semibold text-[#0D3B3E]">
                    {p.title} <span className="font-mono text-xs text-[#52636B]">({p.year})</span>
                  </p>
                  <p className="text-xs text-[#52636B]">{p.summary}</p>
                </li>
              ))}
            </ul>
          </section>
        </div>

        <div className="mt-8 pt-5 border-t border-[#0D3B3E]/12 flex flex-wrap items-center justify-end gap-3 no-print">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-md border border-[#0F2544] text-[#0F2544] text-xs font-semibold hover:bg-[#0F2544] hover:text-white transition-colors cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print / Save PDF</span>
          </button>
          <button
            type="button"
            onClick={handleDownloadSummary}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-[#0D3B3E] text-white text-xs font-semibold hover:bg-[#092B2E] transition-colors cursor-pointer"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Download Resume</span>
          </button>
        </div>
      </div>
    </div>
  );
}
