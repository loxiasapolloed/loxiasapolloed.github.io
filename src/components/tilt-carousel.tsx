import { useCallback, useEffect, useRef, useState } from "react";
import {
  animate,
  useAnimationFrame,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  type AnimationPlaybackControls,
} from "motion/react";
import { useDetectedAspectRatios } from "@/hooks/useDetectedAspectRatios";

export interface TiltCarouselItem {
  title: string;
  image?: string;
  src?: string;
  coverImage?: string;
  alt?: string;
  href?: string;
  /** largura / altura reais da imagem; o cartão respeita essa proporção */
  aspectRatio?: number;
}

export interface TiltCarouselProps {
  items: TiltCarouselItem[];
  cardWidth?: number;
  /** inclinação do palco, em graus */
  tilt?: number;
  perspective?: number;
  /** "vertical" (cima-baixo, padrão) ou "horizontal" (esquerda-direita) */
  orientation?: "vertical" | "horizontal";
  className?: string;
  /** atraso sem interação antes de andar sozinho, em ms */
  autoplayDelay?: number;
  onIndexChange?: (index: number) => void;
}

const mod = (value: number, total: number) => ((value % total) + total) % total;
const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

export function TiltCarousel({
  items,
  cardWidth = 300,
  tilt = 0,
  perspective = 2000,
  orientation = "vertical",
  className = "",
  autoplayDelay = 4000,
  onIndexChange,
}: TiltCarouselProps) {
  const vertical = orientation === "vertical";
  const count = items.length;
  const reducedMotion = useReducedMotion();
  const ratios = useDetectedAspectRatios(items);

  // Uma única motion value de posição (em "cartões"); tudo deriva dela.
  const position = useMotionValue(0);
  const cardRefs = useRef<Array<HTMLDivElement | null>>([]);
  const animationRef = useRef<AnimationPlaybackControls | null>(null);
  const dragging = useRef(false);
  const hovered = useRef(false);
  const dragStart = useRef({ pointer: 0, position: 0, total: 0 });
  const lastMove = useRef({ pointer: 0, t: 0 });
  const velocity = useRef(0); // cartões por segundo
  const dragged = useRef(false);
  const lastInteraction = useRef(0);
  const lastAutoplay = useRef(0);

  const [currentIndex, setCurrentIndex] = useState(0);

  // Distância entre centros: na vertical os cartões se sobrepõem um pouco,
  // como uma roda; na horizontal, idem de lado.
  const spacing = vertical ? cardWidth * 1.18 : cardWidth * 0.84;

  const wrappedDistance = useCallback(
    (index: number, pos: number) => mod(index - pos + count / 2, count) - count / 2,
    [count],
  );

  const stepTo = useCallback(
    (target: number) => {
      animationRef.current?.stop();
      animationRef.current = reducedMotion
        ? animate(position, target, { duration: 0.25, ease: "easeOut" })
        : animate(position, target, {
            type: "spring",
            stiffness: 110,
            damping: 16,
            mass: 1,
          });
    },
    [position, reducedMotion],
  );

  useMotionValueEvent(position, "change", (value) => {
    const index = mod(Math.round(value), count);
    setCurrentIndex((current) => {
      if (current !== index) onIndexChange?.(index);
      return index;
    });
  });

  // Anda sozinho depois de um atraso; pausa com o ponteiro sobre ele,
  // durante o arrasto, com a aba oculta e em reduced motion.
  useEffect(() => {
    lastInteraction.current = performance.now();
    if (reducedMotion) return;
    const timer = window.setInterval(() => {
      const now = performance.now();
      if (
        hovered.current ||
        dragging.current ||
        document.hidden ||
        now - lastInteraction.current < autoplayDelay ||
        now - lastAutoplay.current < 3500
      ) {
        return;
      }
      lastAutoplay.current = now;
      stepTo(Math.round(position.get()) + 1);
    }, 500);
    return () => window.clearInterval(timer);
  }, [autoplayDelay, position, reducedMotion, stepTo]);

  // Posiciona cada cartão direto no DOM a partir da distância ao centro.
  useAnimationFrame(() => {
    const pos = position.get();
    for (let index = 0; index < count; index += 1) {
      const el = cardRefs.current[index];
      if (!el) continue;
      const d = wrappedDistance(index, pos);
      const abs = Math.abs(d);
      const angle = clamp(d * 17, -58, 58);
      const translateZ = -abs * 135;
      const scale = 1 - Math.min(abs * 0.075, 0.34);
      const brightness = 1 - Math.min(abs * 0.2, 0.62);
      const blur = reducedMotion ? 0 : Math.min(Math.max(abs - 1, 0) * 1.1, 5);
      const opacity = abs > 4 ? Math.max(0, 1 - (abs - 4)) : 1;

      el.style.transform = vertical
        ? `translate(-50%, -50%) translateY(${d * spacing}px) translateZ(${translateZ}px) rotateX(${angle}deg) scale(${scale})`
        : `translate(-50%, -50%) translateX(${d * spacing}px) translateZ(${translateZ}px) rotateY(${angle}deg) scale(${scale})`;
      el.style.filter = `brightness(${brightness.toFixed(3)})${blur > 0.05 ? ` blur(${blur.toFixed(2)}px)` : ""}`;
      el.style.opacity = String(opacity);
      el.style.visibility = opacity <= 0 ? "hidden" : "visible";
      el.style.zIndex = String(100 - Math.round(abs * 10));
      el.style.pointerEvents = abs > 3.5 ? "none" : "auto";
    }
  });

  if (!count) return <div className={className} />;

  const pointerCoord = (event: React.PointerEvent) =>
    vertical ? event.clientY : event.clientX;

  return (
    <div
      role="region"
      aria-roledescription="carrossel"
      aria-label={
        vertical
          ? "Carrossel vertical de capas. Use as setas para cima e para baixo."
          : "Carrossel de capas. Use as setas para a esquerda e para a direita."
      }
      tabIndex={0}
      className={`relative overflow-hidden select-none outline-none focus-visible:ring-2 focus-visible:ring-[#C9A04C] ${className}`}
      style={{
        perspective: `${perspective}px`,
        cursor: dragging.current ? "grabbing" : "grab",
        // Na vertical, o arrasto vertical é do carrossel e o horizontal
        // continua livre; na horizontal, o contrário (a página rola).
        touchAction: vertical ? "pan-x" : "pan-y",
      }}
      onPointerEnter={() => {
        hovered.current = true;
      }}
      onPointerLeave={() => {
        hovered.current = false;
      }}
      onPointerDown={(event) => {
        animationRef.current?.stop();
        dragging.current = true;
        dragged.current = false;
        velocity.current = 0;
        const coord = pointerCoord(event);
        dragStart.current = { pointer: coord, position: position.get(), total: 0 };
        lastMove.current = { pointer: coord, t: performance.now() };
        lastInteraction.current = performance.now();
        event.currentTarget.setPointerCapture(event.pointerId);
      }}
      onPointerMove={(event) => {
        if (!dragging.current) return;
        const coord = pointerCoord(event);
        const delta = coord - dragStart.current.pointer;
        dragStart.current.total = delta;
        if (Math.abs(delta) > 6) dragged.current = true;
        // Arrastar para cima/esquerda avança; para baixo/direita volta.
        position.set(dragStart.current.position - delta / spacing);
        const now = performance.now();
        const dt = Math.max(now - lastMove.current.t, 1) / 1000;
        velocity.current = -((coord - lastMove.current.pointer) / spacing) / dt;
        lastMove.current = { pointer: coord, t: now };
        lastInteraction.current = now;
      }}
      onPointerUp={(event) => {
        if (!dragging.current) return;
        dragging.current = false;
        lastInteraction.current = performance.now();
        // Solta com um pouco de arremesso e springs para o cartão mais próximo.
        const throwDistance = reducedMotion ? 0 : clamp(velocity.current, -6, 6) * 0.22;
        stepTo(Math.round(position.get() + throwDistance));
        event.currentTarget.releasePointerCapture(event.pointerId);
        window.setTimeout(() => {
          dragged.current = false;
        }, 80);
      }}
      onPointerCancel={() => {
        dragging.current = false;
        lastInteraction.current = performance.now();
        stepTo(Math.round(position.get()));
      }}
      onKeyDown={(event) => {
        const forward = vertical
          ? event.key === "ArrowDown" || event.key === "ArrowRight"
          : event.key === "ArrowRight" || event.key === "ArrowDown";
        const backward = vertical
          ? event.key === "ArrowUp" || event.key === "ArrowLeft"
          : event.key === "ArrowLeft" || event.key === "ArrowUp";
        if (!forward && !backward) return;
        event.preventDefault();
        lastInteraction.current = performance.now();
        stepTo(Math.round(position.get()) + (forward ? 1 : -1));
      }}
    >
      <div
        className="absolute inset-0"
        style={{
          transform: tilt ? `rotateX(${tilt}deg)` : undefined,
          transformStyle: "preserve-3d",
        }}
      >
        {items.map((item, index) => {
          const image = item.image ?? item.src ?? item.coverImage;
          const ratio = ratios[index] || 0.7;
          const cardHeight = cardWidth / ratio;
          const distanceFromCurrent = wrappedDistance(index, currentIndex);
          const isCurrent = index === currentIndex;

          const content = (
            <img
              src={image}
              alt={item.alt ?? item.title}
              draggable={false}
              className="h-full w-full rounded-[6px] object-cover shadow-2xl"
            />
          );

          return (
            <div
              key={`${item.title}-${index}`}
              ref={(node) => {
                cardRefs.current[index] = node;
              }}
              aria-hidden={Math.abs(distanceFromCurrent) > 2.5 || undefined}
              className="absolute left-1/2 top-1/2 will-change-transform"
              style={{ width: cardWidth, height: cardHeight }}
              onClick={(event) => {
                if (dragged.current) {
                  event.preventDefault();
                  return;
                }
                const d = wrappedDistance(index, position.get());
                if (d < -0.5 || d > 0.5) {
                  // Clicar num cartão fora do centro anda um passo na
                  // direção dele, sem seguir o link.
                  event.preventDefault();
                  lastInteraction.current = performance.now();
                  stepTo(Math.round(position.get()) + (d > 0 ? 1 : -1));
                }
              }}
            >
              {item.href ? (
                <a
                  href={item.href}
                  tabIndex={isCurrent ? 0 : -1}
                  aria-label={item.alt ?? item.title}
                  className="block h-full w-full outline-none focus-visible:ring-2 focus-visible:ring-[#C9A04C]"
                  draggable={false}
                >
                  {content}
                </a>
              ) : (
                <div className="h-full w-full">{content}</div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default TiltCarousel;
