import { useEffect, useRef, useState } from 'react';
import type { AuthorId } from '@/data/authors';
import { ChevronDown } from 'lucide-react';

// Botão "Autores" abaixo do cabeçalho da vitrine: desenrola o menu
// com cada autor; escolher um mostra o perfil dele no painel da
// vitrine (o mesmo espaço da sinopse dos livros), sem navegar para
// página separada. Fecha clicando fora ou com Esc, no computador e
// no celular.
const AUTHORS = [
  { name: 'Mira Andor', detail: 'Trilogia Afelandra', id: 'mira-andor' as AuthorId },
  { name: 'Samantha Tovo', detail: 'Diário de Cassandra', id: 'samantha-tovo' as AuthorId },
  { name: 'Gustavo Tovo', detail: 'Série Brasil Colônia', id: 'gustavo-tovo' as AuthorId },
  { name: 'Autores Traduzidos', detail: 'Clássicos em português', id: 'traduzidos' as AuthorId },
];

export function AuthorsMenu({ onSelect }: { onSelect: (id: AuthorId) => void }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative w-full sm:w-auto">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
        className="btn-secondary flex w-full items-center justify-center gap-2 px-6 py-3 text-sm sm:w-auto md:text-base"
      >
        Autores
        <ChevronDown
          size={16}
          aria-hidden
          className={`transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
        />
      </button>
      <div
        role="menu"
        className={`absolute left-1/2 top-full z-50 w-72 max-w-[calc(100vw-2rem)] -translate-x-1/2 pt-2 transition-all duration-200 ${
          open
            ? 'visible translate-y-0 opacity-100'
            : 'invisible translate-y-1 opacity-0'
        }`}
      >
        <div className="overflow-hidden rounded-xl border border-gold/25 bg-[#12100C]/95 text-left shadow-[0_24px_50px_rgba(0,0,0,0.6)] backdrop-blur-md">
          {AUTHORS.map((author) => (
            <button
              type="button"
              key={author.id}
              role="menuitem"
              onClick={() => {
                setOpen(false);
                onSelect(author.id);
              }}
              className="block w-full px-5 py-3.5 text-left transition-colors hover:bg-[#C9A04C]/10"
            >
              <span className="block font-serif text-base text-cream">
                {author.name}
              </span>
              <span className="block text-xs uppercase tracking-wider text-stone">
                {author.detail}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
