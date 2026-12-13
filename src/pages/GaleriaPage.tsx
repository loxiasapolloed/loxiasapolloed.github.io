import { InfiniteGallery } from "@/components/infinite-gallery";
import { covers } from "@/data/covers";

// Galeria infinita, mantida para comparação; a vitrine principal da
// home é o tilt carousel vertical. As 25 capas reais, cada uma na
// sua proporção, sem distorção.
export function GaleriaPage() {
  return (
    <section className="relative bg-[#11100e]" aria-label="Galeria infinita de capas dos livros">
      <div className="pointer-events-none absolute left-6 top-24 z-30 max-w-sm text-[#F4F1EA] md:left-10">
        <p className="text-xs uppercase tracking-[0.35em] text-[#C9A04C]">Lóxias Apollo</p>
        <h1 className="mt-2 font-serif text-4xl md:text-5xl">Galeria de capas</h1>
        <p className="mt-3 text-sm text-[#B8B2A6]">Arraste ou role para percorrer as 25 capas.</p>
      </div>
      <InfiniteGallery
        items={covers}
        cardWidth={296}
        cardHeight={420}
        className="h-screen"
      />
    </section>
  );
}
