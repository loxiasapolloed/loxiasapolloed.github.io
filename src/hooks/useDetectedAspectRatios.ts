import { useEffect, useState } from "react";

// Proporção detectada da própria imagem em tempo de execução
// (naturalWidth/naturalHeight ao carregar). Assim, trocar o arquivo da
// capa mantendo o mesmo nome em public/images/books/ atualiza tudo em
// cascata — caça-níquel, galeria e carrossel — mesmo se a capa nova
// tiver outra proporção. A proporção guardada nos dados (covers.ts)
// serve só como reserva inicial, até a imagem carregar.

export interface AspectItem {
  image?: string;
  src?: string;
  coverImage?: string;
  aspectRatio?: number;
}

const detected = new Map<string, number>();
const pending = new Set<string>();

const srcOf = (item: AspectItem) => item.image ?? item.src ?? item.coverImage;

/**
 * Devolve a proporção (largura/altura) de cada item: a detectada da
 * imagem carregada, ou a dos dados como reserva inicial.
 */
export function useDetectedAspectRatios(
  items: readonly AspectItem[],
  fallback = 0.7,
): number[] {
  const [, setVersion] = useState(0);
  const key = items.map((item) => srcOf(item) ?? "").join("|");

  useEffect(() => {
    let alive = true;
    for (const src of new Set(key.split("|"))) {
      if (!src || detected.has(src) || pending.has(src)) continue;
      pending.add(src);
      const img = new Image();
      img.onload = () => {
        pending.delete(src);
        if (img.naturalWidth > 0 && img.naturalHeight > 0) {
          detected.set(src, img.naturalWidth / img.naturalHeight);
          if (alive) setVersion((v) => v + 1);
        }
      };
      img.onerror = () => pending.delete(src);
      img.src = src;
    }
    return () => {
      alive = false;
    };
  }, [key]);

  return items.map((item) => {
    const src = srcOf(item);
    const ratio = src ? detected.get(src) : undefined;
    if (ratio && ratio > 0) return ratio;
    return item.aspectRatio && item.aspectRatio > 0 ? item.aspectRatio : fallback;
  });
}
