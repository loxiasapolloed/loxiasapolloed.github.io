import { useEffect } from 'react';
import { X } from 'lucide-react';
import { ManifestoContent } from '../sections/ManifestoContent';

// Manifesto como popup: abre sobre a página pelo botão "Ler o manifesto",
// fecha no botão, clicando fora ou com Esc. Texto integral, com rolagem
// interna quando não cabe na tela.
export function ManifestoModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/75 p-3 backdrop-blur-sm sm:p-6"
      onClick={onClose}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="Manifesto da Loxias Apollo"
        className="relative flex max-h-[92dvh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-[#C9A04C]/35 bg-[#1a1a1a] text-[#F4F1EA] shadow-[0_30px_80px_rgba(0,0,0,0.75)]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#C9A04C]/20 bg-[#14100A] px-5 py-3">
          <span className="text-[11px] uppercase tracking-[0.35em] text-[#C9A04C]">
            Loxias Apollo
          </span>
          <button
            type="button"
            onClick={onClose}
            autoFocus
            className="inline-flex items-center gap-2 rounded-full border border-[#C9A04C]/40 px-4 py-1.5 text-sm text-[#C9A04C] transition-colors hover:bg-[#C9A04C]/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#C9A04C]"
            aria-label="Fechar manifesto"
          >
            <X size={16} aria-hidden />
            Fechar
          </button>
        </div>
        <div className="overflow-y-auto px-5 py-8 sm:px-10">
          <ManifestoContent />
        </div>
      </div>
    </div>
  );
}
