import { useEffect, useMemo, useRef, useState } from "react";
import { useAnimationFrame } from "motion/react";
import { useDetectedAspectRatios } from "@/hooks/useDetectedAspectRatios";

export interface InfiniteGalleryItem {
  id?: string;
  title: string;
  image?: string;
  src?: string;
  coverImage?: string;
  video?: string;
  alt?: string;
  href?: string;
  /** largura / altura reais da imagem; o quadro respeita essa proporção */
  aspectRatio?: number;
}

export interface InfiniteGalleryProps {
  items: InfiniteGalleryItem[];
  cardWidth?: number;
  cardHeight?: number;
  gap?: number;
  className?: string;
}

const mod = (value: number, total: number) => ((value % total) + total) % total;
const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

export function InfiniteGallery({
  items,
  cardWidth = 296,
  cardHeight = 420,
  gap = 28,
  className = "",
}: InfiniteGalleryProps) {
  const rootRef = useRef<HTMLDivElement | null>(null);
  const slotRefs = useRef<Array<HTMLDivElement | null>>([]);
  const mediaRefs = useRef<Array<HTMLElement | null>>([]);
  const [size, setSize] = useState({ width: 1200, height: 800 });
  const [hovered, setHovered] = useState<number | null>(null);
  const hoveredRef = useRef<number | null>(null);
  hoveredRef.current = hovered;
  const ratios = useDetectedAspectRatios(items, cardWidth / cardHeight);

  const camera = useRef({ x: 0, y: 0 });
  const target = useRef({ x: 0, y: 0 });
  const momentum = useRef({ x: 0, y: 0 });
  const dragging = useRef(false);
  const lastPointer = useRef({ x: 0, y: 0, t: 0 });
  const pointerVelocity = useRef({ x: 0, y: 0 });
  const lastInteraction = useRef(0);
  const stretch = useRef({ value: 0, velocity: 0, angle: 0 });
  const reducedMotion = useRef(false);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const update = () => {
      const rect = root.getBoundingClientRect();
      setSize({ width: Math.max(320, rect.width), height: Math.max(320, rect.height) });
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(root);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      reducedMotion.current = media.matches;
    };
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const onWheel = (event: WheelEvent) => {
      event.preventDefault();
      lastInteraction.current = performance.now();
      const scale = event.deltaMode === 1 ? 16 : 1;
      target.current.x += event.deltaX * scale;
      target.current.y += event.deltaY * scale;
      momentum.current.x = 0;
      momentum.current.y = 0;
    };
    root.addEventListener("wheel", onWheel, { passive: false });
    return () => root.removeEventListener("wheel", onWheel);
  }, []);

  const stepX = cardWidth + gap;
  const stepY = cardHeight + gap;
  const cols = Math.max(3, Math.ceil(size.width / stepX) + 2);
  const rows = Math.max(3, Math.ceil(size.height / stepY) + 2);
  const totalWidth = cols * stepX;
  const totalHeight = rows * stepY;

  const slots = useMemo(
    () =>
      Array.from({ length: cols * rows }, (_, index) => {
        const col = index % cols;
        const row = Math.floor(index / cols);
        return {
          index,
          col,
          row,
          item: items[index % items.length],
          repeated: index >= items.length,
          baseX: col * stepX + (row % 2 ? stepX / 2 : 0),
          baseY: row * stepY + (col % 2 ? stepY * 0.08 : 0),
        };
      }),
    [cols, rows, items, stepX, stepY],
  );

  useAnimationFrame((_, deltaMs) => {
    const dt = Math.min(deltaMs / 1000, 0.05);
    const now = performance.now();

    if (!reducedMotion.current && !dragging.current) {
      if (Math.abs(momentum.current.x) > 1 || Math.abs(momentum.current.y) > 1) {
        target.current.x += momentum.current.x * dt;
        target.current.y += momentum.current.y * dt;
        const decay = Math.exp(-2.4 * dt);
        momentum.current.x *= decay;
        momentum.current.y *= decay;
      } else if (now - lastInteraction.current > 3500) {
        target.current.x += 14 * dt;
        target.current.y += 5 * dt;
      }
    }

    const previous = { ...camera.current };
    const easing = reducedMotion.current ? 1 : 1 - Math.exp(-7 * dt);
    camera.current.x += (target.current.x - camera.current.x) * easing;
    camera.current.y += (target.current.y - camera.current.y) * easing;

    const vx = dt > 0 ? (camera.current.x - previous.x) / dt : 0;
    const vy = dt > 0 ? (camera.current.y - previous.y) / dt : 0;
    const speed = Math.hypot(vx, vy);
    if (speed > 8) stretch.current.angle = Math.atan2(vy, vx);

    // Underdamped spring: the rubber stretch overshoots, then settles.
    const desiredStretch = reducedMotion.current ? 0 : clamp(speed / 5200, 0, 0.16);
    const stiffness = 95;
    const damping = 9;
    const acceleration =
      (desiredStretch - stretch.current.value) * stiffness -
      stretch.current.velocity * damping;
    stretch.current.velocity += acceleration * dt;
    stretch.current.value += stretch.current.velocity * dt;

    const blur = reducedMotion.current ? 0 : clamp(speed / 900, 0, 2.4);
    const speedShrink = reducedMotion.current ? 0 : clamp(speed / 9000, 0, 0.07);
    const angle = stretch.current.angle;
    const stretchAmount = clamp(stretch.current.value, -0.05, 0.2);

    slots.forEach((slot) => {
      const el = slotRefs.current[slot.index];
      if (!el) return;
      const x = mod(slot.baseX - camera.current.x + cardWidth, totalWidth) - cardWidth;
      const y = mod(slot.baseY - camera.current.y + cardHeight, totalHeight) - cardHeight;
      const centerX = x + cardWidth / 2;
      const centerY = y + cardHeight / 2;
      const edgeX = Math.abs(centerX - size.width / 2) / Math.max(size.width / 2, 1);
      const edgeY = Math.abs(centerY - size.height / 2) / Math.max(size.height / 2, 1);
      const edge = clamp(Math.max(edgeX, edgeY), 0, 1.25);
      const edgeShrink = edge * edge * 0.055;
      const scale = 1 - speedShrink - edgeShrink;

      el.style.transform =
        `translate3d(${x}px, ${y}px, 0) rotate(${angle}rad) ` +
        `scale(${(1 + stretchAmount) * scale}, ${(1 - stretchAmount * 0.38) * scale}) ` +
        `rotate(${-angle}rad)`;
      el.style.filter = blur > 0.08 ? `blur(${blur.toFixed(2)}px)` : "";
      el.style.zIndex = hoveredRef.current === slot.index ? "20" : "1";

      const media = mediaRefs.current[slot.index];
      if (media) {
        const parallaxX = clamp((size.width / 2 - centerX) * 0.025, -18, 18);
        const parallaxY = clamp((size.height / 2 - centerY) * 0.018, -14, 14);
        const mediaScale = hoveredRef.current === slot.index ? 1.24 : 1.13;
        media.style.transform =
          `translate3d(${parallaxX}px, ${parallaxY}px, 0) scale(${mediaScale})`;
      }
    });
  });

  if (!items.length) return <div className={className} />;

  return (
    <div
      ref={rootRef}
      className={`relative overflow-hidden select-none ${className}`}
      style={{ cursor: dragging.current ? "grabbing" : "grab", touchAction: "none" }}
      onPointerDown={(event) => {
        dragging.current = true;
        lastInteraction.current = performance.now();
        lastPointer.current = { x: event.clientX, y: event.clientY, t: performance.now() };
        pointerVelocity.current = { x: 0, y: 0 };
        momentum.current = { x: 0, y: 0 };
        event.currentTarget.setPointerCapture(event.pointerId);
      }}
      onPointerMove={(event) => {
        if (!dragging.current) return;
        const now = performance.now();
        const dx = event.clientX - lastPointer.current.x;
        const dy = event.clientY - lastPointer.current.y;
        const dt = Math.max(now - lastPointer.current.t, 1) / 1000;
        target.current.x -= dx;
        target.current.y -= dy;
        pointerVelocity.current = {
          x: -dx / dt,
          y: -dy / dt,
        };
        lastPointer.current = { x: event.clientX, y: event.clientY, t: now };
        lastInteraction.current = now;
      }}
      onPointerUp={(event) => {
        dragging.current = false;
        lastInteraction.current = performance.now();
        if (!reducedMotion.current) {
          momentum.current = {
            x: clamp(pointerVelocity.current.x, -1800, 1800),
            y: clamp(pointerVelocity.current.y, -1800, 1800),
          };
        }
        event.currentTarget.releasePointerCapture(event.pointerId);
      }}
      onPointerCancel={() => {
        dragging.current = false;
        lastInteraction.current = performance.now();
      }}
    >
      {slots.map((slot) => {
        const item = slot.item;
        const image = item.image ?? item.src ?? item.coverImage;
        const ratio = ratios[slot.index % items.length] || cardWidth / cardHeight;
        const frameWidth = Math.min(cardWidth, cardHeight * ratio);
        const frameHeight = frameWidth / ratio;
        const content = (
          <>
            <div
              className="absolute overflow-hidden rounded-[4px] bg-neutral-900 shadow-2xl"
              style={{
                width: frameWidth,
                height: frameHeight,
                left: (cardWidth - frameWidth) / 2,
                top: (cardHeight - frameHeight) / 2,
              }}
            >
              {item.video ? (
                <video
                  ref={(node) => {
                    mediaRefs.current[slot.index] = node;
                  }}
                  src={item.video}
                  aria-label={item.alt ?? item.title}
                  autoPlay
                  muted
                  loop
                  playsInline
                  draggable={false}
                  className="h-full w-full object-cover will-change-transform"
                />
              ) : (
                <img
                  ref={(node) => {
                    mediaRefs.current[slot.index] = node;
                  }}
                  src={image}
                  alt={slot.repeated ? "" : item.alt ?? item.title}
                  draggable={false}
                  className="h-full w-full object-cover will-change-transform"
                />
              )}
            </div>
            <div
              className={`pointer-events-none absolute bottom-4 left-1/2 max-w-[86%] -translate-x-1/2 rounded-full bg-white px-4 py-2 text-center text-sm font-medium text-neutral-900 shadow-lg transition-all duration-300 ${
                hovered === slot.index
                  ? "translate-y-0 opacity-100"
                  : "translate-y-4 opacity-0"
              }`}
            >
              <span className="block truncate">{item.title}</span>
            </div>
          </>
        );

        return (
          <div
            key={slot.index}
            ref={(node) => {
              slotRefs.current[slot.index] = node;
            }}
            aria-hidden={slot.repeated || undefined}
            className="absolute left-0 top-0 will-change-transform"
            style={{ width: cardWidth, height: cardHeight }}
            onPointerEnter={() => setHovered(slot.index)}
            onPointerLeave={() => setHovered((current) => (current === slot.index ? null : current))}
          >
            {item.href ? (
              <a
                href={item.href}
                tabIndex={slot.repeated ? -1 : 0}
                aria-label={item.alt ?? item.title}
                className="relative block h-full w-full outline-none focus-visible:ring-2 focus-visible:ring-white"
                onClick={(event) => {
                  if (Math.hypot(pointerVelocity.current.x, pointerVelocity.current.y) > 80) {
                    event.preventDefault();
                  }
                }}
              >
                {content}
              </a>
            ) : (
              <div className="relative h-full w-full">{content}</div>
            )}
          </div>
        );
      })}
    </div>
  );
}

export default InfiniteGallery;
