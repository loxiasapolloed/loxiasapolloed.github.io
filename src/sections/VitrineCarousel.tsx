import { useState } from "react";
import { Link } from "react-router-dom";
import { BookOpen, ChevronRight } from "lucide-react";
import { TiltCarousel } from "@/components/tilt-carousel";
import { covers } from "@/data/covers";

// Vitrine principal: o tilt carousel vertical com as 25 capas reais,
// cada uma na sua proporção. Substitui a antiga vitrine de destaques
// (Catalog.tsx), cuja estrutura virou o perfil de cada livro.
export function VitrineCarousel() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const current = covers[currentIndex];

  return (
    <section
      id="destaques"
      className="relative overflow-hidden bg-[#0B0B0D] py-20"
      aria-label="Vitrine de lançamentos"
    >
      {/* Fundo, o mesmo da antiga vitrine */}
      <div className="absolute inset-0">
        <div className="absolute inset-0 z-10 bg-[#0B0B0D]/85" />
        <img
          src={`${import.meta.env.BASE_URL}images/bg/6.webp`}
          alt=""
          aria-hidden
          className="h-full w-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-[#C9A04C]/5 mix-blend-overlay" />
      </div>

      <div className="relative z-20 mx-auto max-w-6xl px-6">
        <div className="mb-6 text-center">
          <span className="micro-label mb-4 block">Destaques da Editora</span>
          <h2 className="font-serif text-[clamp(32px,4vw,48px)] text-[#F4F1EA]">
            Vitrine de Lançamentos
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-[#B8B2A6]">
            Arraste para cima ou para baixo, use as setas do teclado ou clique
            numa capa fora do centro para percorrer os livros.
          </p>
        </div>

        <TiltCarousel
          items={covers}
          cardWidth={300}
          tilt={0}
          perspective={2000}
          orientation="vertical"
          className="h-[76vh] max-h-[820px] min-h-[560px]"
          onIndexChange={setCurrentIndex}
        />

        <div className="mt-4 text-center">
          <h3 className="font-serif text-2xl text-[#F4F1EA] md:text-3xl">
            {current.title}
          </h3>
          <p className="mt-1 text-sm text-[#B8B2A6]/70">
            {currentIndex + 1} de {covers.length}
          </p>

          <div className="mt-5 flex flex-col items-center justify-center gap-3 sm:flex-row">
            {current.href ? (
              <Link
                to={current.href}
                className="btn-primary flex items-center justify-center gap-2 px-6 py-3"
              >
                <BookOpen size={18} />
                Ver perfil do livro
              </Link>
            ) : (
              <span className="px-6 py-3 text-sm uppercase tracking-wider text-[#B8B2A6]/60">
                Perfil em breve
              </span>
            )}
            <Link
              to="/galeria"
              className="flex items-center justify-center gap-2 rounded border border-[#C9A04C]/40 px-6 py-3 text-[#C9A04C] transition-colors hover:bg-[#C9A04C]/10"
            >
              Galeria infinita
            </Link>
          </div>

          <Link
            to="/acervo"
            className="group mt-8 inline-flex items-center gap-2 text-[#C9A04C] transition-colors hover:text-[#F4F1EA]"
          >
            <span className="border-b border-[#C9A04C]/30 text-sm uppercase tracking-wider transition-colors group-hover:border-[#C9A04C]">
              Ver o acervo completo
            </span>
            <ChevronRight
              size={16}
              className="transition-transform group-hover:translate-x-1"
            />
          </Link>
        </div>
      </div>
    </section>
  );
}
