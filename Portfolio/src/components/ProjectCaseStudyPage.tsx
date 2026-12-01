import { ArrowLeft, ArrowRight, Code2, ExternalLink } from 'lucide-react';
import { PROJECTS, type ProjectCaseStudy } from '../data/portfolio';

interface ProjectCaseStudyPageProps {
  slug: string;
  onBackHome: () => void;
  onOpenProject: (slug: string) => void;
}

export function ProjectCaseStudyPage({
  slug,
  onBackHome,
  onOpenProject,
}: ProjectCaseStudyPageProps) {
  const project = PROJECTS.find((p) => p.slug === slug);

  if (!project) {
    return (
      <main className="mx-auto max-w-4xl px-6 py-24 text-center">
        <h1 className="font-display text-3xl font-bold text-[#0D3B3E] mb-3">
          Case study not found
        </h1>
        <p className="text-sm text-[#52636B] mb-6">
          No engineering case study matches &ldquo;{slug}&rdquo;.
        </p>
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[#0D3B3E] text-white text-sm font-semibold hover:bg-[#092B2E] cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Portfolio</span>
        </button>
      </main>
    );
  }

  const currentIdx = PROJECTS.findIndex((p) => p.slug === project.slug);
  const nextProject = PROJECTS[(currentIdx + 1) % PROJECTS.length];

  return (
    <main className="min-h-screen bg-[#FAFAFB] pb-24">
      <div className="mx-auto max-w-4xl px-6 pt-10">
        {/* Back button */}
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#0D3B3E] hover:text-[#B03A5B] transition-colors mb-8 cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Portfolio</span>
        </button>

        {/* Header & Metadata */}
        <div className="flex flex-wrap items-center gap-3 text-xs text-[#52636B] mb-3">
          <span className="font-mono font-semibold text-[#B03A5B]">{project.category}</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono tabular-nums">{project.year}</span>
          {project.featuredLabel && (
            <>
              <span aria-hidden="true">·</span>
              <span className="font-mono text-[#0D3B3E]">{project.featuredLabel}</span>
            </>
          )}
        </div>

        <h1 className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-[#0D3B3E] leading-tight mb-4">
          {project.title}
        </h1>

        <p className="text-base sm:text-lg text-[#24343B] leading-relaxed mb-6">
          {project.summary}
        </p>

        <div className="flex flex-wrap items-center justify-between gap-4 pb-8 border-b border-[#0D3B3E]/12">
          <p className="font-mono text-xs text-[#0F2544]">
            {project.techStack.join(' · ')}
          </p>

          <div className="flex items-center gap-3">
            <a
              href={project.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2 rounded-md bg-[#0D3B3E] text-white text-xs font-semibold hover:bg-[#092B2E] transition-colors whitespace-nowrap shrink-0"
            >
              <Code2 className="w-3.5 h-3.5" />
              <span>View Repository</span>
            </a>

            {project.demoUrl && (
              <a
                href={project.demoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-md border border-[#0F2544] text-[#0F2544] text-xs font-semibold hover:bg-[#0F2544] hover:text-white transition-colors whitespace-nowrap shrink-0"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                <span>Live Demo</span>
              </a>
            )}
          </div>
        </div>

        {/* Preview Banner */}
        <div className="mt-8 rounded-xl overflow-hidden border border-[#0D3B3E]/12 bg-white shadow-sm">
          <img
            src={project.image}
            alt={project.title}
            referrerPolicy="no-referrer"
            className="w-full max-h-[420px] object-cover"
          />
        </div>

        {/* Benchmark Metrics Row */}
        <div className="mt-8 grid grid-cols-2 sm:grid-cols-4 gap-4">
          {project.metrics.map((m) => (
            <div
              key={m.label}
              className="p-4 rounded-lg bg-white border border-[#0D3B3E]/12"
            >
              <p className="text-xs text-[#52636B] mb-1">{m.label}</p>
              <p className="font-display text-2xl font-bold text-[#0D3B3E] tabular-nums">
                {m.value}
              </p>
              <p className="font-mono text-[11px] text-[#B03A5B] mt-1">{m.context}</p>
            </div>
          ))}
        </div>

        {/* 1. Problem */}
        <section className="mt-12">
          <h2 className="font-display text-xl font-bold text-[#0D3B3E] mb-3">
            01. Problem Statement
          </h2>
          <p className="text-base text-[#24343B] leading-relaxed">
            {project.problem}
          </p>
        </section>

        {/* 2. Architecture Diagram */}
        <section className="mt-12">
          <h2 className="font-display text-xl font-bold text-[#0D3B3E] mb-3">
            02. System Architecture
          </h2>
          <p className="text-sm sm:text-base text-[#24343B] leading-relaxed mb-6">
            {project.architectureSummary}
          </p>

          <ArchitectureDiagram project={project} />
        </section>

        {/* 3. Technical Trade-offs */}
        <section className="mt-12">
          <h2 className="font-display text-xl font-bold text-[#0D3B3E] mb-4">
            03. Technical Trade-offs
          </h2>
          <div className="space-y-4">
            {project.tradeoffs.map((t) => (
              <div
                key={t.decision}
                className="p-5 rounded-lg bg-white border border-[#0D3B3E]/12 border-t-[3px] border-t-[#D4A843]"
              >
                <h3 className="font-display text-base font-bold text-[#0D3B3E] mb-1.5">
                  {t.decision}
                </h3>
                <p className="text-sm text-[#24343B] leading-relaxed">
                  {t.rationale}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* 4. Results & Benchmarks */}
        <section className="mt-12">
          <h2 className="font-display text-xl font-bold text-[#0D3B3E] mb-4">
            04. Results &amp; Verification
          </h2>
          <ul className="space-y-3">
            {project.results.map((res) => (
              <li
                key={res}
                className="flex items-start gap-3 p-4 rounded-lg bg-white border border-[#0D3B3E]/12 text-sm text-[#24343B]"
              >
                <span
                  className="mt-1.5 w-2 h-2 rounded-sm bg-[#B03A5B] shrink-0"
                  aria-hidden="true"
                />
                <span>{res}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* Next Project Navigation */}
        <div className="mt-14 pt-8 border-t border-[#0D3B3E]/12 flex flex-wrap items-center justify-between gap-4">
          <button
            type="button"
            onClick={onBackHome}
            className="text-sm font-semibold text-[#52636B] hover:text-[#0D3B3E] cursor-pointer"
          >
            ← All Projects
          </button>

          <button
            type="button"
            onClick={() => onOpenProject(nextProject.slug)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-white border border-[#0D3B3E]/20 hover:border-[#B03A5B] text-sm font-semibold text-[#0D3B3E] hover:text-[#B03A5B] transition-colors cursor-pointer"
          >
            <span>Next: {nextProject.shortTitle}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </main>
  );
}

function ArchitectureDiagram({ project }: { project: ProjectCaseStudy }) {
  const layerColors: Record<string, string> = {
    ingest: '#0F2544',
    compute: '#0D3B3E',
    storage: '#B03A5B',
    client: '#D4A843',
  };

  return (
    <div className="p-6 rounded-xl bg-white border border-[#0D3B3E]/15 shadow-xs">
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4 items-stretch">
        {project.architectureNodes.map((node, idx) => (
          <div key={node.id} className="relative flex flex-col">
            <div className="flex-1 p-4 rounded-lg bg-[#FAFAFB] border border-[#0D3B3E]/15 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <span
                    className="font-mono text-[11px] font-semibold uppercase tracking-wider"
                    style={{ color: layerColors[node.layer] ?? '#0D3B3E' }}
                  >
                    {node.layer}
                  </span>
                  <span className="font-mono text-[11px] text-[#52636B] tabular-nums">
                    0{idx + 1}
                  </span>
                </div>
                <h3 className="font-display text-sm font-bold text-[#0D3B3E] mb-1">
                  {node.label}
                </h3>
                <p className="text-xs text-[#52636B] leading-relaxed">
                  {node.role}
                </p>
              </div>
              <div
                className="mt-3 h-1 w-full rounded-sm"
                style={{ backgroundColor: layerColors[node.layer] ?? '#0D3B3E' }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
