import { Check, Copy, FileText, Github, Linkedin } from 'lucide-react';
import { useState } from 'react';
import { PROFILE } from '../data/portfolio';

interface ContactFooterSectionProps {
  onOpenCv: () => void;
}

export function ContactFooterSection({ onOpenCv }: ContactFooterSectionProps) {
  const [copied, setCopied] = useState(false);

  const handleCopyEmail = async () => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(PROFILE.email);
      } else {
        const area = document.createElement('textarea');
        area.value = PROFILE.email;
        area.style.position = 'fixed';
        area.style.opacity = '0';
        document.body.appendChild(area);
        area.select();
        document.execCommand('copy');
        document.body.removeChild(area);
      }
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2600);
    } catch {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2600);
    }
  };

  return (
    <footer
      id="contact"
      className="relative pt-8 pb-8 pointer-events-none"
    >
      <div className="mx-auto max-w-6xl px-6">
        {/* Clean Landing Card */}
        <div className="pointer-events-auto max-w-3xl mx-auto rounded-xl bg-white border border-[#0D3B3E]/15 shadow-sm p-6 sm:p-8 text-center">
          <div className="h-[3px] w-20 mx-auto bg-gradient-to-r from-[#B03A5B] to-[#D4A843] mb-5" />

          <p className="font-mono text-xs font-medium text-[#B03A5B] mb-2">
            05. Contact
          </p>

          <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#0D3B3E] mb-3">
            Let&apos;s build something together.
          </h2>

          <p className="text-sm sm:text-base text-[#24343B] leading-relaxed max-w-xl mx-auto mb-7">
            I&apos;m currently open to graduate and entry-level Software Engineering or Data Engineering roles in Porto, remote, or across Europe. Reach out directly—always happy to talk systems, data, or product engineering.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={handleCopyEmail}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-md bg-[#0D3B3E] text-white text-sm font-semibold hover:bg-[#092B2E] transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-[#D4A843]" />
                  <span>Email Copied</span>
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  <span>Copy Email</span>
                </>
              )}
            </button>

            <a
              href={PROFILE.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-md border border-[#0F2544] text-[#0F2544] text-sm font-semibold hover:bg-[#0F2544] hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              <Github className="w-4 h-4" />
              <span>GitHub</span>
            </a>

            <a
              href={PROFILE.linkedinUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-md border border-[#0F2544] text-[#0F2544] text-sm font-semibold hover:bg-[#0F2544] hover:text-white transition-colors whitespace-nowrap shrink-0"
            >
              <Linkedin className="w-4 h-4" />
              <span>LinkedIn</span>
            </a>

            <button
              type="button"
              onClick={onOpenCv}
              className="inline-flex items-center gap-2 px-5 py-3 rounded-md border border-[#B03A5B] text-[#B03A5B] text-sm font-semibold hover:bg-[#B03A5B] hover:text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <FileText className="w-4 h-4" />
              <span>Download CV (PDF)</span>
            </button>
          </div>

          <p className="mt-4 font-mono text-xs text-[#52636B]" aria-live="polite">
            {copied ? `Copied ${PROFILE.email} to clipboard` : PROFILE.email}
          </p>
        </div>

        {/* Dedicated unobstructed stage for Signpost LEGO Minifigure + Quiet Copyright */}
        <div className="h-[340px] sm:h-[360px] flex items-end justify-between border-b border-[#0D3B3E]/12 pb-6 mt-4">
          <p className="pointer-events-auto text-xs text-[#52636B]">
            © {new Date().getFullYear()} {PROFILE.name} · {PROFILE.location}
          </p>
          <p className="pointer-events-auto font-mono text-xs text-[#0D3B3E]">
            Thanks for visiting
          </p>
        </div>
      </div>
    </footer>
  );
}
