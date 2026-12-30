import { useEffect } from 'react';
import { ExternalLink, Maximize2, X } from 'lucide-react';

export function ImageLightbox({
  open,
  onClose,
  src,
  alt,
  title,
  caption,
}: {
  open: boolean;
  onClose: () => void;
  src: string;
  alt: string;
  title?: string;
  caption?: string;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="rsi-lightbox fixed inset-0 z-[100] flex flex-col bg-[#020812]/92 backdrop-blur-xl"
      role="dialog"
      aria-modal="true"
      aria-label={title || alt}
    >
      <div className="relative z-20 flex items-center justify-between gap-4 border-b border-white/10 px-4 py-3 text-white sm:px-6">
        <div className="min-w-0">
          <p className="flex items-center gap-2 font-mono text-[9px] uppercase tracking-[0.22em] text-brand-300">
            <Maximize2 className="h-3 w-3" /> Full-frame view
          </p>
          {title && <p className="mt-0.5 truncate font-display text-sm font-semibold sm:text-base">{title}</p>}
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <a
            href={src}
            target="_blank"
            rel="noreferrer"
            className="hidden items-center gap-1.5 rounded-full border border-white/15 px-3 py-1.5 text-[11px] font-semibold text-white/75 transition hover:bg-white/10 hover:text-white sm:inline-flex"
          >
            Open original <ExternalLink className="h-3 w-3" />
          </a>
          <button
            type="button"
            onClick={onClose}
            className="grid h-9 w-9 place-items-center rounded-full border border-white/15 text-white/75 transition hover:bg-white/10 hover:text-white"
            aria-label="Close full-frame view"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
      <button type="button" className="absolute inset-0 z-0 cursor-zoom-out" onClick={onClose} aria-label="Close full-frame view" />
      <div
        className="relative z-10 flex min-h-0 flex-1 flex-col items-center justify-center gap-4 px-3 py-4 sm:px-8 sm:py-6"
        onClick={(event) => {
          if (event.target === event.currentTarget) onClose();
        }}
      >
        <img
          src={src}
          alt={alt}
          className="max-h-[calc(100vh-11rem)] w-auto max-w-full rounded-2xl border border-white/10 bg-white object-contain shadow-[0_40px_120px_-30px_rgba(0,0,0,.9)]"
        />
        {caption && <p className="max-w-3xl text-center text-[12px] leading-relaxed text-white/60">{caption}</p>}
      </div>
    </div>
  );
}
