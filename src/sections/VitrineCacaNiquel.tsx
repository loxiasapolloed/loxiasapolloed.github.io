import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Dices } from "lucide-react";
import {
  animate,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
  type AnimationPlaybackControls,
  type MotionValue,
} from "motion/react";
import { covers, type CoverItem } from "@/data/covers";
import { books } from "@/data/books";
import { useDetectedAspectRatios } from "@/hooks/useDetectedAspectRatios";
import { ManifestoContent } from "@/sections/ManifestoContent";
import {
  authorProfiles,
  translatedAuthors,
  type AuthorId,
} from "@/data/authors";

// Vitrine caça-níquel conforme o desenho do Tavo: o arqueiro
// animado ocupa toda a largura como fundo integrado do topo e da
// roleta. Logo no canto superior esquerdo, slogan no direito,
// título "Vitrine" só em letras amareladas com branco (degradê
// amarelo-branco) sobre o fundo preto semitransparente da caixa da
// roleta, no topo dela, acima dos botões "início | manifesto",
// a grade 3x3 e um único botão de girar abaixo dela, que começa
// como "sorteio" e depois do primeiro giro vira "gire novamente".
// Não há coluna fixa de autores: o painel inicial (direita no
// computador, abaixo no celular) já traz Nossos Autores, com três
// colunas verticais girando como a roleta dos livros — cada foto
// para acima do nome do seu autor — e o botão aos autores clássicos;
// clicar numa foto/nome mostra o perfil no mesmo painel, e o botão
// "Início" volta ao painel inicial. O manifesto abre no mesmo painel. O texto
// do manifesto rola sozinho devagar para cima, em loop. O painel,
// em qualquer conteúdo (livro, manifesto, início, perfil), tem a
// mesma ALTURA e os mesmos contornos da caixa da roleta; a largura
// é a natural do layout. Botões início/manifesto/sorteio em
// maiúsculas capitulares e títulos no padrão da palavra Vitrine.
// Manifesto, Nossos autores e o convite inicial "não sabe o que
// ler" não têm "amostra"/"ir à loja"; como o convite é um texto
// muito pequeno, abaixo dele no mesmo painel entra Nossos autores.
// A coluna CENTRAL desce e as PONTAS sobem. O sorteio é um saco
// embaralhado com os 25 livros: todos saem antes de qualquer um se
// repetir, e o primeiro do novo ciclo nunca é o último do anterior.
// Para nas 8 linhas da grade 3x3 com três capas iguais na linha
// vencedora. Um par de dados ao lado do nome de cada autor — e ao
// lado do botão aos autores clássicos — refina o sorteio: gira só
// entre os livros daquele autor, conforme a autoria definida em
// src/data/books.ts; livro sem autoria definida só entra no
// sorteio geral dos 25. Com prefers-reduced-motion,
// entra o quadro estático do arqueiro.

const mod = (value: number, total: number) => ((value % total) + total) % total;
const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

/** Escrita da palavra Vitrine: Cinzel com degradê branco-amarelo.
 *  É o padrão dos títulos de livro, manifesto e autores. */
const vitrineTitleClass =
  "bg-gradient-to-b from-white via-[#FFF3C4] to-[#E8C766] bg-clip-text font-vitrine font-bold uppercase tracking-wide text-transparent [filter:drop-shadow(0_2px_3px_rgba(0,0,0,0.75))_drop-shadow(0_6px_18px_rgba(0,0,0,0.55))]";

/** Contorno do painel: o mesmo da caixa da roleta (fundo preto
 *  semitransparente, raio, sombra, anel e desfoque). A altura é
 *  aplicada à parte, medida da caixa da máquina. */
const panelShellClass =
  "overflow-y-auto rounded-[1.75rem] bg-black/45 p-6 shadow-[0_24px_60px_rgba(0,0,0,0.45)] ring-1 ring-white/15 backdrop-blur-[2px] sm:p-8";

/** Livros sorteáveis: as 25 capas, com ou sem perfil. */
const drawPool: CoverItem[] = covers;

/**
 * Autoria para o sorteio refinado pelos dados: vem de
 * src/data/books.ts (campo `author` e `isTranslation`), ligada à
 * capa pelo `href` (/livro/:id). Livro sem autoria definida —
 * capa sem perfil ou autor "Autor a definir" — só entra no
 * sorteio geral dos 25; definir o autor em books.ts já coloca o
 * livro no sorteio refinado daquele autor (ou dos clássicos, se
 * `isTranslation`), sem programar de novo. Hoje: Mira Andor 4
 * livros, Samantha Tovo 2, Gustavo Tovo 4 e clássicos 3.
 */
const coverIndexByBookId = new Map(
  covers.flatMap((cover, index) =>
    cover.href ? [[cover.href.replace("/livro/", ""), index] as const] : [],
  ),
);
const authorDrawPools: Record<AuthorId, number[]> = {
  "mira-andor": [],
  "samantha-tovo": [],
  "gustavo-tovo": [],
  traduzidos: [],
};
for (const book of books) {
  const coverIndex = coverIndexByBookId.get(book.id);
  if (coverIndex === undefined) continue;
  if (book.isTranslation) {
    authorDrawPools.traduzidos.push(coverIndex);
    continue;
  }
  const profile = authorProfiles.find((a) => a.name === book.author);
  if (profile) authorDrawPools[profile.id].push(coverIndex);
}

/** Arqueiro animado em WebP, cabeçalho integral da página. */
const archerAnimated = `${import.meta.env.BASE_URL}images/bg/5.webp`;
/** Quadro estático do mesmo arqueiro, para prefers-reduced-motion. */
const archerStatic = `${import.meta.env.BASE_URL}images/bg/5-estatico.webp`;

/**
 * Saco embaralhado do sorteio: uma permutação de todos os índices,
 * para sortear todos os livros antes de qualquer um se repetir.
 * Os sorteios tiram do fim do saco; `avoidFirst` é o último livro
 * do ciclo anterior (ou o último clicado), que não pode ser o
 * primeiro a sair do novo ciclo.
 */
export function shuffledDrawBag(poolSize: number, avoidFirst = -1): number[] {
  const bag = Array.from({ length: poolSize }, (_, i) => i);
  for (let i = bag.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [bag[i], bag[j]] = [bag[j], bag[i]];
  }
  if (poolSize > 1 && bag[bag.length - 1] === avoidFirst) {
    const swapWith = Math.floor(Math.random() * (poolSize - 1));
    [bag[bag.length - 1], bag[swapWith]] = [bag[swapWith], bag[bag.length - 1]];
  }
  return bag;
}

/**
 * Linhas vencedoras possíveis: as 8 linhas da grade 3x3 das janelas —
 * linhas superior, central e inferior, as três colunas verticais e as
 * duas diagonais. Cada célula é { janela, deslocamento vertical em
 * cartões } (-1 = fileira de cima, 0 = centro, 1 = fileira de baixo).
 * Os três livros da linha são o mesmo livro sorteado, tipo 777.
 */
interface WinCell {
  reel: number;
  offset: number;
}
const WIN_LINES: WinCell[][] = [
  // Linhas horizontais: superior, central e inferior
  [-1, 0, 1].map((offset) => [0, 1, 2].map((reel) => ({ reel, offset }))),
  // Colunas verticais: esquerda, central e direita
  [0, 1, 2].map((reel) => [-1, 0, 1].map((offset) => ({ reel, offset }))),
  // Diagonais: descendo e subindo
  [
    [
      { reel: 0, offset: -1 },
      { reel: 1, offset: 0 },
      { reel: 2, offset: 1 },
    ],
    [
      { reel: 0, offset: 1 },
      { reel: 1, offset: 0 },
      { reel: 2, offset: -1 },
    ],
  ],
].flat();

/**
 * Ordem das capas em cada coluna. As pontas usam permutações da lista
 * para as três colunas não mostrarem sempre os mesmos vizinhos; só o
 * livro sorteado coincide, na linha vencedora.
 */
const baseReelOrders: number[][] = (() => {
  const total = covers.length;
  const identity = covers.map((_, i) => i);
  const permute = (step: number, shift: number) =>
    identity.map((i) => (i * step + shift) % total);
  return [permute(7, 3), identity, permute(11, 5)];
})();

interface ReelProps {
  /** posição em "cartões"; o cartão i está no centro quando posição ≡ i (mod total) */
  position: MotionValue<number>;
  /** ordem das capas nesta coluna (índices em `covers`) */
  order: number[];
  cardWidth: number;
  spacing: number;
  /** acende as molduras douradas da linha vencedora nesta janela */
  highlight: boolean;
  /** deslocamentos da linha vencedora nesta janela (0, 1 ou 3 células) */
  highlightOffsets: number[];
  /** clicar numa capa mostra a sinopse dela */
  onSelect: (cover: CoverItem) => void;
  /** capas clicáveis (não durante o giro) */
  selectable: boolean;
  /** proporção detectada de cada capa (índice em `covers`) */
  ratios: number[];
}

/**
 * Uma janela do caça-níquel: cartões arredondados num palco com
 * perspectiva; a distância ao centro comanda afastamento vertical,
 * rotateX, escala, brilho e blur — o mesmo espírito do tilt carousel.
 * As transformações são escritas direto no DOM a cada frame.
 * O recorte é rígido: nada aparece fora da janela.
 */
function Reel({ position, order, cardWidth, spacing, highlight, highlightOffsets, ratios, onSelect, selectable }: ReelProps) {
  const cardRefs = useRef<Array<HTMLDivElement | null>>([]);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const lastPos = useRef(position.get());
  const total = covers.length;

  useAnimationFrame(() => {
    const pos = position.get();
    // Blur proporcional à velocidade: no giro rápido as capas borram.
    const speed = Math.abs(pos - lastPos.current) * 60; // cartões/segundo
    lastPos.current = pos;
    if (wrapRef.current) {
      const blur = clamp((speed - 2.5) * 0.55, 0, 5);
      wrapRef.current.style.filter = blur > 0.15 ? `blur(${blur.toFixed(2)}px)` : "";
    }
    for (let i = 0; i < total; i += 1) {
      const el = cardRefs.current[i];
      if (!el) continue;
      const d = mod(i - pos + total / 2, total) - total / 2;
      const ad = Math.abs(d);
      if (ad > 2.6) {
        el.style.opacity = "0";
        el.style.pointerEvents = "none";
        continue;
      }
      const scale = 1 - Math.min(ad, 2) * 0.13;
      const rotateX = clamp(-d * 22, -52, 52);
      const brightness = 1 - Math.min(ad, 2) * 0.34;
      const blur = ad > 1 ? (ad - 1) * 2.2 : 0;
      el.style.opacity = ad > 2.1 ? String(clamp(2.6 - ad, 0, 1)) : "1";
      el.style.pointerEvents = "auto";
      el.style.zIndex = String(100 - Math.round(ad * 10));
      el.style.transform =
        `translate(-50%, -50%) translateY(${(d * spacing).toFixed(2)}px) ` +
        `translateZ(${(-ad * 90).toFixed(1)}px) rotateX(${rotateX.toFixed(2)}deg) ` +
        `scale(${scale.toFixed(3)})`;
      el.style.filter = `brightness(${brightness.toFixed(3)})${blur ? ` blur(${blur.toFixed(2)}px)` : ""}`;
    }
  });

  return (
    <div
      className="relative h-full w-full overflow-hidden"
      style={{ perspective: 1200 }}
      aria-hidden
    >
      <div ref={wrapRef} className="absolute inset-0 overflow-hidden will-change-[filter]">
        {order.map((coverIndex, i) => {
          const cover = covers[coverIndex];
          const height = cardWidth / (ratios[coverIndex] || cover.aspectRatio);
          return (
            <div
              key={i}
              ref={(el) => {
                cardRefs.current[i] = el;
              }}
              onClick={selectable ? () => onSelect(cover) : undefined}
              title={selectable ? `Ver a sinopse de ${cover.title}` : undefined}
              className={`absolute left-1/2 top-1/2 overflow-hidden rounded-xl shadow-[0_18px_40px_rgba(0,0,0,0.55)] will-change-transform ${selectable ? "cursor-pointer" : ""}`}
              style={{ width: cardWidth, height }}
            >
              <img
                src={cover.image}
                alt=""
                draggable={false}
                loading={i < 6 ? "eager" : "lazy"}
                className="h-full w-full select-none object-cover"
              />
            </div>
          );
        })}
      </div>
      {/* Sombras de cima e de baixo, para as capas sumirem nas bordas da janela */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-[110] h-16 bg-gradient-to-b from-black/75 to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-[110] h-16 bg-gradient-to-t from-black/75 to-transparent" />
      {/* Molduras da linha vencedora: douradas e acesas quando o
          sorteio para aqui (uma por célula da linha nesta janela;
          três quando a linha é esta coluna). Sem sorteio, só a
          moldura discreta do centro. */}
      {(highlight && highlightOffsets.length ? highlightOffsets : [0]).map(
        (offset) => (
          <div
            key={offset}
            className={`pointer-events-none absolute left-1/2 top-1/2 z-[120] rounded-2xl border-2 transition-all duration-500 ${
              highlight && highlightOffsets.length
                ? "loxias-win-frame border-[#F2D57E] shadow-[0_0_36px_rgba(232,199,102,0.75)]"
                : "border-[#C9A04C]/30"
            }`}
            style={{
              width: cardWidth + 14,
              height: spacing * 1.02,
              transform: `translate(-50%, calc(-50% + ${offset * spacing}px))`,
            }}
          />
        ),
      )}
    </div>
  );
}


/**
 * Roleta de autores: uma única linha/janela, no espírito da roleta
 * de livros. Ao abrir um perfil, as imagens representativas de Mira,
 * Samantha e Gustavo passam girando e param exatamente no autor
 * escolhido. As imagens são fotos provisórias em
 * public/images/authors/ (600×750, 4:5): substituir o arquivo por
 * foto real no mesmo tamanho/proporção atualiza a roleta. Com prefers-reduced-motion, já
 * nasce parada no autor certo.
 */
function AuthorRoulette({
  activeId,
  reducedMotion,
}: {
  activeId: AuthorId;
  reducedMotion: boolean | null;
}) {
  const activeIndex = Math.max(
    0,
    authorProfiles.findIndex((author) => author.id === activeId),
  );
  const itemHeight = 150;
  const target = 18 + activeIndex;
  const position = useMotionValue(reducedMotion ? target : target - 12);
  const stripRef = useRef<HTMLDivElement | null>(null);
  const cardRefs = useRef<Array<HTMLDivElement | null>>([]);
  const lastPos = useRef(position.get());
  const [landed, setLanded] = useState(Boolean(reducedMotion));
  const repeatedAuthors = useMemo(
    () =>
      Array.from(
        { length: 24 },
        (_, i) => authorProfiles[i % authorProfiles.length],
      ),
    [],
  );

  useEffect(() => {
    if (reducedMotion) {
      position.set(target);
      setLanded(true);
      return;
    }
    setLanded(false);
    position.set(target - 12);
    const controls = animate(position, target, {
      duration: 1.9,
      ease: [0.08, 0.72, 0.12, 1],
      onComplete: () => setLanded(true),
    });
    return () => controls.stop();
  }, [position, reducedMotion, target]);

  useAnimationFrame(() => {
    const pos = position.get();
    const speed = Math.abs(pos - lastPos.current) * 60;
    lastPos.current = pos;
    if (stripRef.current) {
      const blur = clamp((speed - 2.2) * 0.5, 0, 4);
      stripRef.current.style.transform = `translateY(${(-(pos + 0.5) * itemHeight).toFixed(2)}px)`;
      stripRef.current.style.filter =
        blur > 0.15 ? `blur(${blur.toFixed(2)}px)` : "";
    }
    cardRefs.current.forEach((el, i) => {
      if (!el) return;
      const distance = Math.abs(i - pos);
      const scale = 1 - Math.min(distance, 1) * 0.045;
      const brightness = 1 - Math.min(distance, 1) * 0.42;
      el.style.transform = `scale(${scale.toFixed(3)})`;
      el.style.filter = `brightness(${brightness.toFixed(3)})`;
      el.style.opacity = distance > 1.35 ? "0" : "1";
    });
  });

  const activeAuthor = authorProfiles[activeIndex];

  return (
    <div
      className="relative mb-6 h-[168px] overflow-hidden rounded-[1.75rem] border border-[#C9A04C]/25 bg-black/55 shadow-[inset_0_0_42px_rgba(0,0,0,0.65)]"
      role="img"
      aria-label={`Roleta de autores parada em ${activeAuthor.name}`}
    >
      <div
        ref={stripRef}
        className="absolute inset-x-3 top-1/2 will-change-transform"
        aria-hidden
      >
        {repeatedAuthors.map((author, i) => (
          <div
            key={`${author.id}-${i}`}
            className="flex items-center py-1.5"
            style={{ height: itemHeight }}
          >
            <div
              ref={(el) => {
                cardRefs.current[i] = el;
              }}
              className="flex h-full w-full overflow-hidden rounded-[1.35rem] border border-white/10 bg-[#14100A]/90 shadow-[0_16px_38px_rgba(0,0,0,0.5)] will-change-transform"
            >
              <img
                src={author.image}
                alt=""
                draggable={false}
                className="h-full w-24 shrink-0 select-none object-cover sm:w-32"
              />
              <div className="flex min-w-0 flex-1 flex-col justify-center px-4 py-3 sm:px-6">
                <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#C9A04C]">
                  Autor
                </span>
                <span className={`${vitrineTitleClass} mt-1 text-[clamp(22px,4vw,36px)] leading-none`}>
                  {author.name}
                </span>
                <span className="mt-2 truncate text-sm text-[#D8D2C4]/80">
                  {author.imageCaption}
                </span>
              </div>
              <div className="hidden w-16 shrink-0 items-center justify-center border-l border-[#C9A04C]/15 font-vitrine text-4xl text-[#C9A04C]/70 sm:flex">
                {author.initial}
              </div>
            </div>
          </div>
        ))}
      </div>
      <div className="pointer-events-none absolute inset-x-0 top-0 z-10 h-10 bg-gradient-to-b from-black/80 to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-10 bg-gradient-to-t from-black/80 to-transparent" />
      <div
        className={`pointer-events-none absolute inset-x-2 top-1/2 z-20 -translate-y-1/2 rounded-[1.55rem] border-2 transition-all duration-500 ${
          landed
            ? "border-[#F2D57E] shadow-[0_0_34px_rgba(232,199,102,0.55)]"
            : "border-[#C9A04C]/35"
        }`}
        style={{ height: itemHeight + 4 }}
      />
    </div>
  );
}


/**
 * Manifesto com auto-rolagem lenta para cima, em loop suave como
 * créditos: o texto é duplicado e, ao passar da primeira cópia, a
 * rolagem volta exatamente uma cópia, sem salto visível. Pausa com
 * o ponteiro sobre o painel, com foco dentro dele ou ao interagir
 * (roda do mouse, toque, arrastar a barra), para dar para ler.
 * Com prefers-reduced-motion, sem auto-rolagem: cópia única e
 * rolagem manual normal.
 *
 * O deslocamento é acumulado em `offset` e só então aplicado ao
 * `scrollTop`: somar frações de pixel direto no `scrollTop` não
 * avança em navegadores que arredondam a leitura — o texto ficava
 * parado e a cópia do loop aparecia como duplicação.
 */
function ManifestoAutoScrollPanel({
  reducedMotion,
  height,
}: {
  reducedMotion: boolean | null;
  /** Mesma altura da caixa da roleta, medida na página. A largura
   *  é a natural do layout. */
  height: number;
}) {
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const firstCopyRef = useRef<HTMLDivElement | null>(null);
  const hovered = useRef(false);
  const focused = useRef(false);
  const pauseUntil = useRef(0);
  const offset = useRef(0);

  useEffect(() => {
    if (reducedMotion) return;
    const el = scrollRef.current;
    if (el) el.scrollTop = 0;
    offset.current = 0;
    let frame = 0;
    let last = performance.now();
    const step = (now: number) => {
      const node = scrollRef.current;
      const first = firstCopyRef.current;
      const dt = Math.min(now - last, 50) / 1000;
      last = now;
      if (
        node &&
        first &&
        !hovered.current &&
        !focused.current &&
        now >= pauseUntil.current
      ) {
        // ~20 px/s: devagar, para acompanhar a leitura. O avanço
        // fica em `offset`, que cresce sempre, mesmo que o
        // navegador arredonde o `scrollTop` exibido.
        offset.current += dt * 20;
        const loopPoint = first.offsetHeight + 64;
        if (loopPoint > 0 && offset.current >= loopPoint) {
          offset.current -= loopPoint;
        }
        node.scrollTop = offset.current;
      }
      frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [reducedMotion]);

  const pauseBriefly = () => {
    pauseUntil.current = performance.now() + 5000;
  };

  return (
    <div className="relative w-full" style={{ height }}>
    <div
      ref={scrollRef}
      tabIndex={0}
      aria-label="Manifesto da Loxias Apollo, com rolagem automática lenta; passe o ponteiro ou toque para pausar e ler"
      onPointerEnter={() => {
        hovered.current = true;
      }}
      onPointerLeave={() => {
        hovered.current = false;
        pauseUntil.current = performance.now() + 800;
      }}
      onFocus={() => {
        focused.current = true;
      }}
      onBlur={() => {
        focused.current = false;
      }}
      onWheel={pauseBriefly}
      onTouchStart={pauseBriefly}
      onPointerDown={pauseBriefly}
      onScroll={(e) => {
        // Rolagem manual (pausada): sincroniza o acumulador para a
        // auto-rolagem retomar de onde o leitor deixou.
        if (
          hovered.current ||
          focused.current ||
          performance.now() < pauseUntil.current
        ) {
          offset.current = e.currentTarget.scrollTop;
        }
      }}
      className={`${panelShellClass} h-full w-full [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-[#FFF3C4]`}
    >
      <div ref={firstCopyRef} className="manifesto-panel">
        <ManifestoContent />
      </div>
      {!reducedMotion ? (
        <div aria-hidden className="manifesto-panel mt-16">
          <ManifestoContent />
        </div>
      ) : null}
    </div>
    {/* Degradê só na base: o texto desvanece embaixo na área
        de rolagem, sem esconder a auto-rolagem. No topo não há
        degradê escuro e a barra de rolagem não é desenhada. */}
    <div
      aria-hidden
      className="pointer-events-none absolute inset-x-px bottom-px h-16 rounded-b-[1.75rem] bg-gradient-to-t from-black/85 via-black/45 to-transparent"
    />
    </div>
  );
}

/**
 * Par de dados amarelos com pontos pretos, sem contorno, ao lado do nome de cada autor — e ao lado
 * do botão aos autores clássicos — para refinar o sorteio: clicar
 * gira a roleta dos livros só entre os livros daquele autor (ou
 * dos clássicos). Desenhado em SVG no estilo dourado do site;
 * botão de verdade, com rótulo acessível e dica no título.
 */
function DicePairButton({
  label,
  onClick,
  disabled,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
}) {
  const gradientId = useId().replace(/:/g, "");
  const gold = `url(#${gradientId})`;
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      title={label}
      aria-label={label}
      className="group shrink-0 bg-transparent p-0.5 transition hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:hover:translate-y-0 hover:brightness-110 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#FFF3C4] disabled:cursor-wait disabled:opacity-50"
    >
      <svg
        width="34"
        height="24"
        viewBox="0 0 48 34"
        aria-hidden
        className="block transition-transform duration-300 group-hover:rotate-[8deg]"
      >
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#FFF3C4" />
            <stop offset="55%" stopColor="#E8C766" />
            <stop offset="100%" stopColor="#C98A10" />
          </linearGradient>
        </defs>
        {/* Dado de trás, com três pontos */}
        <g transform="rotate(14 34 13)">
          <rect x="24" y="3" width="20" height="20" rx="4.5" fill={gold} />
          <circle cx="29.5" cy="8.5" r="2" fill="#171106" />
          <circle cx="34" cy="13" r="2" fill="#171106" />
          <circle cx="38.5" cy="17.5" r="2" fill="#171106" />
        </g>
        {/* Dado da frente, com cinco pontos */}
        <g transform="rotate(-10 14 21)">
          <rect x="3" y="10" width="22" height="22" rx="5" fill={gold} />
          <circle cx="8.5" cy="15.5" r="2.1" fill="#171106" />
          <circle cx="19.5" cy="15.5" r="2.1" fill="#171106" />
          <circle cx="14" cy="21" r="2.1" fill="#171106" />
          <circle cx="8.5" cy="26.5" r="2.1" fill="#171106" />
          <circle cx="19.5" cy="26.5" r="2.1" fill="#171106" />
        </g>
      </svg>
    </button>
  );
}

/**
 * Uma coluna da roleta de "Nossos autores": as fotos dos três
 * autores passam girando na vertical e param com a foto deste autor
 * acima do nome dele, como na roleta dos livros. As pontas sobem e a
 * central desce; as paradas são escalonadas e a central para por
 * último. Clicar na foto ou no nome abre o perfil no painel. Com
 * prefers-reduced-motion, já nasce parada na foto certa.
 */
function AuthorColumnReel({
  author,
  column,
  reducedMotion,
  onSelect,
  onRefinedDraw,
  spinning,
}: {
  author: (typeof authorProfiles)[number];
  column: number;
  reducedMotion: boolean | null;
  onSelect: (authorId: AuthorId) => void;
  /** dados ao lado do nome: sorteia só entre os livros do autor */
  onRefinedDraw: (authorId: AuthorId) => void;
  spinning: boolean;
}) {
  const itemHeight = 168;
  // Posição final: uma repetição cuja foto é a deste autor.
  const target = 18 + column;
  // Pontas sobem (posição cresce), central desce (posição diminui).
  const travel = column === 1 ? 12 : -12;
  const position = useMotionValue(reducedMotion ? target : target + travel);
  const stripRef = useRef<HTMLElement | null>(null);
  const cardRefs = useRef<Array<HTMLElement | null>>([]);
  const lastPos = useRef(position.get());
  const [landed, setLanded] = useState(Boolean(reducedMotion));
  const repeatedAuthors = useMemo(
    () =>
      Array.from(
        { length: 30 },
        (_, i) => authorProfiles[i % authorProfiles.length],
      ),
    [],
  );

  useEffect(() => {
    if (reducedMotion) {
      position.set(target);
      setLanded(true);
      return;
    }
    setLanded(false);
    position.set(target + travel);
    const controls = animate(position, target, {
      // Paradas escalonadas: esquerda, direita e a central por último.
      duration: [1.9, 3.3, 2.6][column],
      ease: [0.1, 0.8, 0.08, 1],
      onComplete: () => setLanded(true),
    });
    return () => controls.stop();
  }, [column, position, reducedMotion, target, travel]);

  useAnimationFrame(() => {
    const pos = position.get();
    const speed = Math.abs(pos - lastPos.current) * 60;
    lastPos.current = pos;
    if (stripRef.current) {
      const blur = clamp((speed - 2.4) * 0.5, 0, 4.5);
      stripRef.current.style.transform = `translateY(${(-(pos + 0.5) * itemHeight).toFixed(2)}px)`;
      stripRef.current.style.filter =
        blur > 0.15 ? `blur(${blur.toFixed(2)}px)` : "";
    }
    cardRefs.current.forEach((el, i) => {
      if (!el) return;
      const distance = Math.abs(i - pos);
      const scale = 1 - Math.min(distance, 1.5) * 0.06;
      const brightness = 1 - Math.min(distance, 1.5) * 0.38;
      el.style.transform = `scale(${scale.toFixed(3)})`;
      el.style.filter = `brightness(${brightness.toFixed(3)})`;
      el.style.opacity = distance > 1.6 ? "0" : "1";
    });
  });

  return (
    <div className="min-w-0">
      <button
        type="button"
        onClick={() => onSelect(author.id)}
        aria-label={`Ver perfil de ${author.name}`}
        className="relative block h-[288px] w-full overflow-hidden rounded-[1.15rem] border border-white/10 bg-black/45 shadow-[inset_0_0_36px_rgba(0,0,0,0.55)] focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-[#FFF3C4]"
      >
        <span ref={stripRef} className="absolute inset-x-1.5 top-1/2 block will-change-transform" aria-hidden>
          {repeatedAuthors.map((item, i) => (
            <span
              key={`${item.id}-${i}`}
              className="flex items-center py-1.5"
              style={{ height: itemHeight }}
            >
              <span
                ref={(el) => {
                  cardRefs.current[i] = el;
                }}
                className="relative block h-full w-full overflow-hidden rounded-[1rem] border border-white/10 bg-[#14100A]/90 shadow-[0_14px_32px_rgba(0,0,0,0.45)] will-change-transform"
              >
                <img
                  src={item.image}
                  alt=""
                  draggable={false}
                  className="h-full w-full select-none object-cover"
                />
                <span className="absolute inset-x-0 bottom-0 block truncate bg-gradient-to-t from-black/85 via-black/45 to-transparent px-2 pb-2 pt-7 text-left font-serif text-base font-semibold leading-tight text-[#F4F1EA]">
                  {item.name}
                </span>
              </span>
            </span>
          ))}
        </span>
        <span className="pointer-events-none absolute inset-x-0 top-0 z-10 h-12 bg-gradient-to-b from-black/80 to-transparent" />
        <span className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-12 bg-gradient-to-t from-black/80 to-transparent" />
        <span
          className={`pointer-events-none absolute inset-x-1 top-1/2 z-20 -translate-y-1/2 rounded-[1.1rem] border-2 transition-all duration-500 ${
            landed
              ? "border-[#F2D57E] shadow-[0_0_30px_rgba(232,199,102,0.55)]"
              : "border-[#C9A04C]/30"
          }`}
          style={{ height: itemHeight + 2 }}
        />
      </button>
      <div className="flex items-start gap-1 px-0.5 pb-1 pt-2">
        <button
          type="button"
          onClick={() => onSelect(author.id)}
          className="min-w-0 flex-1 rounded-b-[1.15rem] px-1 text-center transition hover:brightness-125 focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-[#FFF3C4]"
          aria-label={`Ver perfil de ${author.name}`}
        >
          <span className={`${vitrineTitleClass} block truncate text-lg leading-tight sm:text-xl`}>
            {author.name}
          </span>
          <span className="mt-0.5 block truncate text-[10px] uppercase tracking-wider text-[#D8D2C4]/75">
            {author.detail}
          </span>
        </button>
        <DicePairButton
          label={`Sortear só entre os livros de ${author.name}`}
          onClick={() => onRefinedDraw(author.id)}
          disabled={spinning}
        />
      </div>
    </div>
  );
}

/**
 * "Nossos autores" igual à roleta dos livros: três colunas girando
 * na vertical, cada uma parando a foto do seu autor na posição
 * correta, acima do nome dele — Mira, Samantha e Gustavo. Clicar numa
 * foto ou num nome abre o perfil no painel.
 */
function AuthorsColumnsRoulette({
  reducedMotion,
  onSelect,
  onRefinedDraw,
  spinning,
}: {
  reducedMotion: boolean | null;
  onSelect: (authorId: AuthorId) => void;
  onRefinedDraw: (authorId: AuthorId) => void;
  spinning: boolean;
}) {
  return (
    <div
      className="mx-auto mt-2 grid max-w-2xl grid-cols-3 gap-2 sm:gap-3"
      aria-label="Roleta de autores: Mira Andor, Samantha Tovo e Gustavo Tovo"
    >
      {authorProfiles.map((author, column) => (
        <AuthorColumnReel
          key={author.id}
          author={author}
          column={column}
          reducedMotion={reducedMotion}
          onSelect={onSelect}
          onRefinedDraw={onRefinedDraw}
          spinning={spinning}
        />
      ))}
    </div>
  );
}

/**
 * Conteúdo de "Nossos autores" no painel: roleta de três colunas
 * parando cada foto sob o nome do seu autor e, abaixo, o botão aos
 * autores clássicos. Aparece no painel inicial, abaixo do convite
 * "não sabe o que ler", que sozinho é um texto
 * muito pequeno para o painel. Sem "amostra"/"ir à loja".
 */
function AuthorsPanelContent({
  reducedMotion,
  onSelect,
  onRefinedDraw,
  spinning,
  showHeader = true,
}: {
  reducedMotion: boolean | null;
  onSelect: (authorId: AuthorId) => void;
  /** dados ao lado de cada nome e do botão aos clássicos */
  onRefinedDraw: (authorId: AuthorId) => void;
  spinning: boolean;
  showHeader?: boolean;
}) {
  return (
    <>
      {showHeader ? (
        <>
          <span className="micro-label mb-3 block">Autores</span>
          <h3 className={`${vitrineTitleClass} text-3xl leading-tight`}>
            Nossos autores
          </h3>
        </>
      ) : null}
      <AuthorsColumnsRoulette
        reducedMotion={reducedMotion}
        onSelect={onSelect}
        onRefinedDraw={onRefinedDraw}
        spinning={spinning}
      />
      <div className="mt-4 flex items-center justify-center gap-2">
        <button
          type="button"
          onClick={() => onSelect("traduzidos")}
          className="rounded-full border border-black/35 bg-gradient-to-b from-[#F2D57E] via-[#E0A81E] to-[#C98A10] px-6 py-3 text-center font-serif text-xl font-bold leading-none tracking-wide text-[#171106] [font-variant-caps:small-caps] shadow-[0_12px_28px_rgba(0,0,0,0.42)] transition hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:hover:translate-y-0 hover:brightness-110 focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-[#FFF3C4]"
        >
          Autores Clássicos
        </button>
        <DicePairButton
          label="Sortear só entre os livros dos autores clássicos"
          onClick={() => onRefinedDraw("traduzidos")}
          disabled={spinning}
        />
      </div>
    </>
  );
}


/** Luzes de marquise ao redor da grade, como máquina de tigrinho:
 *  lâmpadas douradas alternando aceso/apagado durante o giro e na
 *  celebração. Decorativas, fora da árvore de acessibilidade. */
function MarqueeLights({ active, fast }: { active: boolean; fast?: boolean }) {
  const bulbs = useMemo(() => {
    const list: { left: string; top: string; delay: number }[] = [];
    const per = 14;
    for (let i = 0; i < per; i++) {
      const t = `${(i / (per - 1)) * 100}%`;
      list.push({ left: t, top: "4px", delay: i % 2 });
      list.push({ left: t, top: "calc(100% - 12px)", delay: (i + 1) % 2 });
    }
    const side = 10;
    for (let i = 1; i < side - 1; i++) {
      const t = `${(i / (side - 1)) * 100}%`;
      list.push({ left: "4px", top: t, delay: i % 2 });
      list.push({ left: "calc(100% - 12px)", top: t, delay: (i + 1) % 2 });
    }
    return list;
  }, []);
  if (!active) return null;
  return (
    <div className="pointer-events-none absolute inset-0 z-[160]" aria-hidden>
      {bulbs.map((b, i) => (
        <span
          key={i}
          className="loxias-bulb absolute h-2 w-2 rounded-full"
          style={{
            left: b.left,
            top: b.top,
            animationDelay: `${b.delay * (fast ? 0.16 : 0.32)}s`,
            animationDuration: fast ? "0.32s" : "0.64s",
          }}
        />
      ))}
    </div>
  );
}

/** Explosão de confete/moedas douradas sobre a capa vencedora. */
function GoldenConfetti({ seed }: { seed: string }) {
  const pieces = useMemo(
    () =>
      Array.from({ length: 46 }, (_, i) => {
        const rand = (n: number) => {
          const x = Math.sin(seed.length * 97 + i * 57 + n * 131) * 10000;
          return x - Math.floor(x);
        };
        return {
          left: `${rand(1) * 100}%`,
          delay: `${rand(2) * 0.9}s`,
          duration: `${1.7 + rand(3) * 1.6}s`,
          size: 5 + rand(4) * 7,
          round: rand(5) > 0.45,
          drift: `${(rand(6) - 0.5) * 90}px`,
          spin: `${360 + rand(7) * 540}deg`,
          color: ["#F2D57E", "#E8C766", "#FFF3C4", "#C98A10"][i % 4],
        };
      }),
    [seed],
  );
  return (
    <div className="pointer-events-none absolute inset-0 z-[170] overflow-hidden" aria-hidden>
      {pieces.map((piece, i) => (
        <span
          key={i}
          className="loxias-confetti absolute top-[-4%]"
          style={
            {
              left: piece.left,
              width: piece.size,
              height: piece.round ? piece.size : piece.size * 0.45,
              borderRadius: piece.round ? "9999px" : "2px",
              background: `radial-gradient(circle at 35% 30%, #FFF8DC, ${piece.color} 65%)`,
              boxShadow: "0 0 8px rgba(242,213,126,0.8)",
              animationDelay: piece.delay,
              animationDuration: piece.duration,
              "--loxias-drift": piece.drift,
              "--loxias-spin": piece.spin,
            } as React.CSSProperties
          }
        />
      ))}
    </div>
  );
}

const celebrationCss = `
@keyframes loxias-bulb { 0%,100% { background:#FFF3C4; box-shadow:0 0 12px 3px rgba(242,213,126,.95);} 50% { background:#7a5a12; box-shadow:0 0 2px rgba(242,213,126,.25);} }
.loxias-bulb { animation-name: loxias-bulb; animation-iteration-count: infinite; animation-timing-function: ease-in-out; }
@keyframes loxias-confetti { 0% { transform: translate3d(0,-10%,0) rotate(0deg); opacity:1;} 85% { opacity:1;} 100% { transform: translate3d(var(--loxias-drift), 560px, 0) rotate(var(--loxias-spin)); opacity:0;} }
.loxias-confetti { animation-name: loxias-confetti; animation-iteration-count: 1; animation-timing-function: cubic-bezier(.2,.7,.4,1); animation-fill-mode: both; }
@keyframes loxias-win-frame { 0%,100% { border-color:#FFF3C4; box-shadow:0 0 42px rgba(242,213,126,.95), inset 0 0 22px rgba(242,213,126,.45); opacity:1;} 50% { border-color:#C98A10; box-shadow:0 0 10px rgba(242,213,126,.35), inset 0 0 6px rgba(242,213,126,.15); opacity:.72;} }
.loxias-win-frame { animation: loxias-win-frame .42s ease-in-out infinite; }
@keyframes loxias-win-line { 0%,100% { opacity:1;} 50% { opacity:.35;} }
.loxias-win-line { animation: loxias-win-line .42s ease-in-out infinite; }
@keyframes loxias-winner-overlay { 0% { opacity:0;} 100% { opacity:1;} }
.loxias-winner-overlay { animation: loxias-winner-overlay 1.1s ease both; }
@keyframes loxias-winner-in { 0% { transform: scale(.68) rotate(-2deg); opacity:0;} 60% { transform: scale(1.03) rotate(.6deg); opacity:1;} 100% { transform: scale(1) rotate(0deg); opacity:1;} }
.loxias-winner-in { animation: loxias-winner-in 1.15s cubic-bezier(.22,.9,.28,1) both; }
@keyframes loxias-winner-pulse { 0%,100% { filter: drop-shadow(0 0 18px rgba(242,213,126,.55));} 50% { filter: drop-shadow(0 0 42px rgba(242,213,126,.95));} }
.loxias-winner-pulse { animation: loxias-winner-pulse 1.15s ease-in-out infinite; }
@keyframes loxias-combo-pop { 0% { transform: scale(.4) rotate(-6deg); opacity:0;} 60% { transform: scale(1.18) rotate(2deg); opacity:1;} 100% { transform: scale(1) rotate(-2deg); opacity:1;} }
.loxias-combo-pop { animation: loxias-combo-pop .5s cubic-bezier(.2,1.6,.4,1) .55s both; }
@keyframes loxias-shine { 0% { transform: translateX(-130%) skewX(-18deg);} 100% { transform: translateX(230%) skewX(-18deg);} }
.loxias-shine { animation: loxias-shine 1.6s ease-in-out .4s infinite; }
@media (prefers-reduced-motion: reduce) {
  .loxias-bulb, .loxias-confetti, .loxias-winner-in, .loxias-winner-overlay, .loxias-winner-pulse, .loxias-combo-pop, .loxias-shine, .loxias-win-frame, .loxias-win-line { animation: none !important; }
  .loxias-confetti { display: none; }
}
`;

export function VitrineCacaNiquel() {
  const reducedMotion = useReducedMotion();
  const archerImage = reducedMotion ? archerStatic : archerAnimated;
  const total = covers.length;
  // Proporção detectada da própria imagem; covers.ts é só reserva.
  const ratios = useDetectedAspectRatios(covers);

  // Posições das três colunas, em cartões.
  const leftPos = useMotionValue(3);
  const centerPos = useMotionValue(0);
  const rightPos = useMotionValue(7);
  const positions = useMemo(
    () => [leftPos, centerPos, rightPos],
    [leftPos, centerPos, rightPos],
  );
  // Sentido de cada coluna: pontas sobem (posição cresce), centro desce.
  const directions = [1, -1, 1] as const;

  const [spinning, setSpinning] = useState(false);
  // Um botão só de girar, abaixo da grade: começa escrito
  // "sorteio" e, depois do primeiro giro, vira "gire novamente".
  const [hasSpun, setHasSpun] = useState(false);
  const [result, setResult] = useState<CoverItem | null>(null);
  // Um painel só: livro (sem resultado, é o painel inicial com
  // citação, convite e Nossos Autores), manifesto ou perfil de
  // um autor.
  const [panel, setPanel] = useState<
    | { kind: "book" }
    | { kind: "manifesto" }
    | { kind: "author"; authorId: AuthorId }
  >({ kind: "book" });
  const [landed, setLanded] = useState(false);
  // Fase intermediária do resultado: primeiro a grade fica visível
  // com a sequência vencedora contornada e piscando; só depois a
  // capa maior ocupa a grade, em transição devagar.
  const [showWinner, setShowWinner] = useState(false);
  // Celebração estilo tigrinho: sequência de sorteios vira combo e
  // pontos contados na tela do resultado (sem dinheiro, só festa).
  const [combo, setCombo] = useState(0);
  const [points, setPoints] = useState(0);
  const [shownPoints, setShownPoints] = useState(0);
  const [winCells, setWinCells] = useState<WinCell[]>([
    { reel: 0, offset: 0 },
    { reel: 1, offset: 0 },
    { reel: 2, offset: 0 },
  ]);
  // Ordens das colunas; numa linha vertical, a coluna vencedora ganha o
  // livro sorteado repetido em três posições seguidas (777 na coluna).
  const [reelOrders, setReelOrders] = useState<number[][]>(baseReelOrders);
  // Sacos embaralhados do sorteio: o geral, com os 25 livros, e um
  // para cada recorte refinado pelos dados (cada autor e os
  // clássicos). Ninguém se repete até o saco do recorte esvaziar, e
  // o novo ciclo não começa pelo último livro sorteado ou clicado.
  const drawBags = useRef<Record<string, number[]>>({});
  const lastDrawn = useRef(-1);
  const hovered = useRef(false);
  const animations = useRef<AnimationPlaybackControls[]>([]);
  const timers = useRef<number[]>([]);

  // Largura do cartão conforme o espaço das três janelas. A altura das
  // janelas acompanha: três fileiras inteiras cabem dentro da máquina,
  // para a linha diagonal aparecer sem vazar.
  const reelsBoxRef = useRef<HTMLDivElement | null>(null);
  const [boxSize, setBoxSize] = useState({ width: 500, height: 600 });
  const [cardWidth, setCardWidth] = useState(132);
  useEffect(() => {
    const box = reelsBoxRef.current;
    if (!box) return;
    const measure = () => {
      const w = box.clientWidth;
      setBoxSize({ width: w, height: box.clientHeight });
      setCardWidth(clamp(Math.floor((w - 56) / 3), 76, 138));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(box);
    return () => observer.disconnect();
  }, []);
  const spacing = cardWidth * 1.5;
  const windowsHeight = Math.round(spacing * 2 + cardWidth * 1.66);

  // Altura da caixa inteira da máquina (fundo preto semitransparente),
  // medida na página: o painel — livro, manifesto, início ou
  // perfil — usa exatamente essa altura e os mesmos contornos,
  // para os dois blocos casarem lado a lado. A largura do painel é
  // a natural do layout, sem forçar a largura da máquina.
  const machineBoxRef = useRef<HTMLDivElement | null>(null);
  const [machineHeight, setMachineHeight] = useState(790);
  useEffect(() => {
    const box = machineBoxRef.current;
    if (!box) return;
    const measure = () => {
      setMachineHeight(box.clientHeight);
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(box);
    return () => observer.disconnect();
  }, []);

  // Deriva lenta em repouso, nos sentidos de cada coluna (pausa com o
  // ponteiro sobre a máquina). Depois do sorteio, o resultado fica
  // parado alguns segundos e então as colunas VOLTAM a se movimentar;
  // a sinopse continua com o livro sorteado até o próximo giro.
  useAnimationFrame((_, delta) => {
    if (spinning || landed || reducedMotion || hovered.current) return;
    const dt = Math.min(delta, 50) / 1000;
    positions.forEach((pos, reel) => {
      pos.set(pos.get() + directions[reel] * dt * 0.14);
    });
  });

  useEffect(() => {
    if (reducedMotion || shownPoints === points) {
      setShownPoints(points);
      return;
    }
    const from = shownPoints;
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const t = Math.min((now - start) / 900, 1);
      setShownPoints(Math.round(from + (points - from) * (1 - Math.pow(1 - t, 3))));
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [points, reducedMotion]);

  useEffect(
    () => () => {
      animations.current.forEach((a) => a.stop());
      timers.current.forEach((t) => window.clearTimeout(t));
    },
    [],
  );

  // Tira o próximo livro do saco do recorte (geral ou refinado por
  // autor/clássicos), reembaralhando ao esgotar sem começar pelo
  // último livro sorteado ou clicado. O livro que sai também sai
  // dos outros sacos, para não se repetir logo em outro recorte.
  // Recorte ainda sem livros mapeados cai no conjunto geral dos
  // 25, sem quebrar — o mecanismo fica pronto para quando a
  // autoria for definida em books.ts.
  const takeFromBag = useCallback((scope: AuthorId | "geral"): number => {
    const pool =
      scope === "geral" || authorDrawPools[scope].length === 0
        ? drawPool.map((_, i) => i)
        : authorDrawPools[scope];
    const key = pool.length === drawPool.length ? "geral" : scope;
    if (!drawBags.current[key]?.length) {
      drawBags.current[key] = shuffledDrawBag(
        pool.length,
        pool.indexOf(lastDrawn.current),
      ).map((position) => pool[position]);
    }
    const winnerIndex = drawBags.current[key].pop() ?? pool[0];
    Object.keys(drawBags.current).forEach((other) => {
      if (other !== key) {
        drawBags.current[other] = drawBags.current[other].filter(
          (i) => i !== winnerIndex,
        );
      }
    });
    lastDrawn.current = winnerIndex;
    return winnerIndex;
  }, []);

  const spin = useCallback(
    (scope: AuthorId | "geral" = "geral") => {
      if (spinning) return;
    setHasSpun(true);
    setPanel({ kind: "book" });
    setSpinning(true);
    setLanded(false);
    setShowWinner(false);
    timers.current.forEach((t) => window.clearTimeout(t));
    timers.current = [];

    // Sorteio do saco embaralhado do recorte: no geral, os 25
    // livros saem todos antes de qualquer um se repetir; no
    // refinado pelos dados, só os livros daquele autor (ou dos
    // clássicos), também sem repetir dentro do recorte.
    const winnerIndex = takeFromBag(scope);
    const winner = covers[winnerIndex];
    // No celular, os dados ficam no painel abaixo da máquina:
    // rola até a roleta para o giro refinado ser visto.
    if (scope !== "geral" && window.innerWidth < 1024) {
      machineBoxRef.current?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }

    // Linha vencedora sorteada entre as 8 da grade 3x3: linhas
    // superior/central/inferior, as três colunas e as duas diagonais.
    // Os três livros da linha são o mesmo livro sorteado, tipo 777.
    const line = WIN_LINES[Math.floor(Math.random() * WIN_LINES.length)];
    setWinCells(line);
    const vertical = line.every((cell) => cell.reel === line[0].reel);

    // Ordens das colunas neste giro. Numa coluna vencedora, o livro
    // sorteado ocupa três posições seguidas daquela coluna (cima,
    // centro e baixo); nas outras linhas, ordens normais.
    const orders = baseReelOrders.map((order) => [...order]);
    let verticalCenter = -1;
    if (vertical) {
      const reel = line[0].reel;
      verticalCenter = orders[reel].indexOf(winnerIndex);
      [-1, 0, 1].forEach((d) => {
        orders[reel][mod(verticalCenter + d, total)] = winnerIndex;
      });
    }
    setReelOrders(orders);

    // Alvo de cada coluna, viajando no sentido dela (centro desce,
    // pontas sobem): o livro sorteado na célula da linha; nas colunas
    // fora da linha (só acontece na linha vertical), uma capa qualquer.
    const finalIndexes = orders.map((order, reel) => {
      const cells = line.filter((cell) => cell.reel === reel);
      if (!cells.length) {
        let idx = Math.floor(Math.random() * total);
        while (order[idx] === winnerIndex) {
          idx = Math.floor(Math.random() * total);
        }
        return idx;
      }
      if (vertical) return verticalCenter;
      return order.indexOf(winnerIndex) - cells[0].offset;
    });
    const travels = reducedMotion ? [6, 8, 7] : [total * 2 + 9, total * 3 + 14, total * 2 + 17];
    // Paradas escalonadas: a coluna da linha vertical (ou a central,
    // nas outras linhas) para por último e revela o resultado.
    const lastReel = vertical ? line[0].reel : 1;
    const stopOrder = [0, 1, 2].filter((r) => r !== lastReel).concat(lastReel);
    const stopTimes = reducedMotion ? [0.35, 0.45, 0.55] : [2.1, 2.9, 3.7];
    const durations = [0, 0, 0];
    stopOrder.forEach((reel, i) => {
      durations[reel] = stopTimes[i];
    });

    animations.current.forEach((a) => a.stop());
    animations.current = positions.map((pos, reel) => {
      const current = pos.get();
      const dir = directions[reel];
      const target =
        dir > 0
          ? finalIndexes[reel] +
            total * Math.ceil((current + travels[reel] - finalIndexes[reel]) / total)
          : finalIndexes[reel] +
            total * Math.floor((current - travels[reel] - finalIndexes[reel]) / total);
      // Near-miss: a última coluna passa um pouco do livro vencedor
      // e volta, o suspense clássico do tigrinho.
      if (!reducedMotion && reel === lastReel) {
        return animate(pos, [current, target + dir * 0.85, target], {
          duration: durations[reel],
          times: [0, 0.9, 1],
          ease: [0.12, 0.82, 0.08, 1] as [number, number, number, number],
        });
      }
      return animate(pos, target, {
        duration: durations[reel],
        // Arranque rápido e desaceleração longa, como máquina de verdade.
        ease: [0.12, 0.82, 0.08, 1] as [number, number, number, number],
      });
    });

    // A última coluna para: a grade fica alguns instantes com a
    // sequência vencedora contornada e piscando, como slot machine
    // marcando a linha premiada; depois a capa maior ocupa a grade
    // em transição devagar, fica 8s e as colunas voltam a derivar.
    const finish = window.setTimeout(
      () => {
        setResult(winner);
        setSpinning(false);
        setLanded(true);
        const reveal = () => {
          setShowWinner(true);
          setCombo((c) => {
            const next = c + 1;
            setPoints((p) => p + 300 + next * 100);
            return next;
          });
        };
        if (reducedMotion) {
          // Sem piscar: capa maior direto, transição simples.
          reveal();
        } else {
          const revealTimer = window.setTimeout(reveal, 2100);
          const resume = window.setTimeout(() => {
            setLanded(false);
            setShowWinner(false);
          }, 2100 + 8000);
          timers.current.push(revealTimer, resume);
        }
      },
      Math.max(...durations) * 1000 + 60,
    );
    timers.current.push(finish);
    },
    [spinning, positions, reducedMotion, total, takeFromBag],
  );

  // Clicar numa capa mostra a sinopse dela no painel, igual ao
  // resultado do sorteio. O livro clicado conta como já sorteado
  // no ciclo atual: sai do saco, para ninguém se repetir antes
  // de todos os 25 passarem.
  const asideRef = useRef<HTMLElement | null>(null);
  const selectCover = useCallback(
    (cover: CoverItem) => {
      if (spinning) return;
      timers.current.forEach((t) => window.clearTimeout(t));
      timers.current = [];
      setLanded(false);
      setShowWinner(false);
      setPanel({ kind: "book" });
      setResult(cover);
      const coverIndex = covers.indexOf(cover);
      if (coverIndex >= 0) {
        // Saco geral vazio (antes do 1º giro ou virada de ciclo): o
        // clique abre o ciclo novo já fora do saco. O livro clicado
        // também sai dos sacos refinados dos autores/clássicos.
        if (!drawBags.current.geral?.length) {
          drawBags.current.geral = shuffledDrawBag(
            drawPool.length,
            lastDrawn.current,
          );
        }
        Object.keys(drawBags.current).forEach((key) => {
          drawBags.current[key] = drawBags.current[key].filter(
            (i) => i !== coverIndex,
          );
        });
        lastDrawn.current = coverIndex;
      }
      // No celular a sinopse fica abaixo da máquina: rola até ela.
      if (window.innerWidth < 1024) {
        window.setTimeout(() => {
          asideRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
        }, 60);
      }
    },
    [spinning],
  );

  // Manifesto e autores aparecem no mesmo painel da sinopse, sem
  // popup e sem navegar para página separada.
  const scrollPanelIntoView = useCallback(() => {
    if (window.innerWidth < 1024) {
      window.setTimeout(() => {
        asideRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }, 60);
    }
  }, []);
  const showManifesto = useCallback(() => {
    setPanel({ kind: "manifesto" });
    scrollPanelIntoView();
  }, [scrollPanelIntoView]);
  const showAuthor = useCallback(
    (authorId: AuthorId) => {
      setPanel({ kind: "author", authorId });
      scrollPanelIntoView();
    },
    [scrollPanelIntoView],
  );
  const authorProfile =
    panel.kind === "author"
      ? authorProfiles.find((a) => a.id === panel.authorId) ?? null
      : null;

  const book = useMemo(() => {
    if (!result?.href) return null;
    const id = result.href.replace("/livro/", "");
    return books.find((b) => b.id === id) ?? null;
  }, [result]);

  // O botão "Início" volta o painel ao estado inicial — citação,
  // "não sabe o que ler" e Nossos Autores com a roleta e os dados —
  // pois o início já tem a página de autores. Limpar o resultado é
  // o que faz o painel voltar ao convite inicial.
  const showHome = useCallback(() => {
    setResult(null);
    setLanded(false);
    setPanel({ kind: "book" });
    scrollPanelIntoView();
  }, [scrollPanelIntoView]);

  // Botões "amostra" e "ir à loja" do painel. Só ligam quando há
  // dado real no projeto: URLs com "..." ou "/teste/" são
  // marcadores de posição, não loja de verdade.
  const isRealExternalUrl = (url?: string) =>
    Boolean(url && !url.includes("...") && !url.includes("/teste/"));
  const actionBook = useMemo(() => {
    if (panel.kind === "book") return book;
    if (panel.kind !== "author") return null;
    const candidates =
      panel.authorId === "traduzidos"
        ? books.filter((b) => b.isTranslation)
        : books.filter((b) => b.author === authorProfile?.name);
    return (
      candidates.find(
        (b) =>
          b.sampleUrl ||
          Object.values(b.buyLinks ?? {}).some((url) =>
            isRealExternalUrl(url),
          ),
      ) ??
      candidates[0] ??
      null
    );
  }, [panel, book, authorProfile]);
  const sampleUrl = actionBook?.sampleUrl;
  // "ir à loja" abre a página modelo /loja levando o livro do
  // painel; a venda será pela Shopee quando houver link real.
  const storePath = actionBook
    ? `/loja?livro=${encodeURIComponent(actionBook.id)}`
    : "/loja";
  const panelActions = (
    <>
      <div className="sticky bottom-0 z-10 mt-7 grid grid-cols-2 gap-2 px-1 pb-3">
        {sampleUrl ? (
          <a
            href={sampleUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center bg-gradient-to-b from-[#F2D57E] via-[#E0A81E] to-[#C98A10] text-center rounded-full border border-black/35 px-3 py-3 font-serif text-xl font-bold leading-none tracking-wide text-[#171106] [font-variant-caps:small-caps] shadow-[0_12px_28px_rgba(0,0,0,0.42)] transition hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:hover:translate-y-0 hover:brightness-110 focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-[#FFF3C4]"
          >
            Amostra
          </a>
        ) : (
          <button
            type="button"
            disabled
            title="Amostra ainda não cadastrada para este conteúdo"
            className="cursor-not-allowed bg-gradient-to-b from-[#F2D57E]/45 via-[#E0A81E]/45 to-[#C98A10]/45 text-center rounded-full border border-black/35 px-3 py-3 font-serif text-xl font-bold leading-none tracking-wide text-[#171106] [font-variant-caps:small-caps] shadow-[0_12px_28px_rgba(0,0,0,0.42)] transition hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:hover:translate-y-0 hover:brightness-110 focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-[#FFF3C4] text-[#171106]/70 hover:translate-y-0 hover:brightness-100"
          >
            Amostra · Em Breve
          </button>
        )}
        <Link
          to={storePath}
          className="flex items-center justify-center bg-gradient-to-b from-[#F2D57E] via-[#E0A81E] to-[#C98A10] text-center rounded-full border border-black/35 px-3 py-3 font-serif text-xl font-bold leading-none tracking-wide text-[#171106] [font-variant-caps:small-caps] shadow-[0_12px_28px_rgba(0,0,0,0.42)] transition hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:hover:translate-y-0 hover:brightness-110 focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-[#FFF3C4]"
        >
          Ir à Loja
        </Link>
      </div>
    </>
  );

  // Traço dourado ligando os três livros iguais da linha vencedora.
  const winLinePoints = useMemo(() => {
    const gap = 8;
    const windowWidth = (boxSize.width - gap * 2) / 3;
    const vertical = winCells.every((cell) => cell.reel === winCells[0].reel);
    const cells = [...winCells].sort((a, b) =>
      vertical ? a.offset - b.offset : a.reel - b.reel,
    );
    return cells
      .map((cell) => {
        const x = cell.reel * (windowWidth + gap) + windowWidth / 2;
        const y = boxSize.height / 2 + cell.offset * spacing;
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      })
      .join(" ");
  }, [boxSize, winCells, spacing]);

  return (
    <section
      id="destaques"
      className="relative isolate overflow-hidden bg-[#0B0B0D] pb-14 pt-5 sm:pt-7 lg:pb-20"
      aria-label="Vitrine de lançamentos"
    >
      {/* Fundo integrado: o arqueiro animado ocupa toda a largura,
          de lateral a lateral, atrás do topo e da roleta, ajustando-se
          conforme a página. Véus de legibilidade sem escondê-lo. */}
      <div className="absolute inset-0 -z-10" aria-hidden>
        <img
          src={archerImage}
          alt=""
          draggable={false}
          className="h-full w-full select-none object-cover object-[62%_center] opacity-95 lg:object-center"
        />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(255,255,255,0.16)_0%,rgba(0,0,0,0.04)_24%,rgba(0,0,0,0.40)_58%,rgba(11,11,13,0.90)_100%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(0,0,0,0.34)_0%,transparent_42%,rgba(0,0,0,0.30)_100%)]" />
      </div>

      <div className="relative mx-auto w-full max-w-[1500px] px-4 sm:px-6 lg:px-10">
        {/* Topo: logo e slogan alinhados horizontalmente, na
            mesma base. O logo fica fora da moldura da roleta,
            acima da Vitrine e maior que as letras dela; no
            computador, centralizado sobre a coluna da máquina. */}
        <header className="flex items-end justify-between gap-4 lg:grid lg:grid-cols-[minmax(340px,430px)_minmax(0,1fr)] lg:gap-8 xl:gap-12">
          <div className="flex shrink-0 justify-start lg:justify-center">
            <img
              src={`${import.meta.env.BASE_URL}images/logo.png`}
              alt="Loxias Apollo"
              className="h-14 w-auto [filter:drop-shadow(0_1px_2px_rgba(255,246,213,0.55))_drop-shadow(0_5px_16px_rgba(0,0,0,0.62))] sm:h-20 lg:h-24"
              onError={(e) => {
                e.currentTarget.style.display = "none";
              }}
            />
          </div>
          <p className="max-w-[44vw] text-right font-serif text-[clamp(12px,1.7vw,21px)] font-semibold italic leading-tight text-[#171106] drop-shadow-[0_1px_8px_rgba(255,246,213,0.75)] sm:max-w-md lg:justify-self-end">
            Editora Independente de Literatura Local e Mundial
          </p>
        </header>

        <div className="mt-3 grid gap-8 lg:grid-cols-[minmax(340px,430px)_minmax(0,1fr)] lg:items-start xl:gap-12">
          {/* Coluna da esquerda: título e a máquina do sorteio */}
          <div
            className="mx-auto w-[min(94vw,430px)] lg:mx-0 lg:w-full"
            onPointerEnter={() => {
              hovered.current = true;
            }}
            onPointerLeave={() => {
              hovered.current = false;
            }}
          >
            <div
              ref={machineBoxRef}
              className="space-y-2 rounded-[1.75rem] bg-black/45 p-2 shadow-[0_24px_60px_rgba(0,0,0,0.45)] ring-1 ring-white/15 backdrop-blur-[2px]"
            >
              {/* Vitrine sem botão: só letras amareladas com branco
                  (degradê amarelo-branco) sobre o fundo preto
                  semitransparente da roleta, acima dos botões
                  início/manifesto. O logo fica acima dela,
                  centralizado com ela, mas fora da moldura. */}
              <h1 className={`${vitrineTitleClass} select-none pb-1 pt-1 text-center text-[clamp(22px,2.6vw,32px)] leading-none`}>
                Vitrine
                <span className="sr-only"> de Lançamentos</span>
              </h1>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={showHome}
                  aria-pressed={panel.kind === "book" && !result}
                  className={`rounded-full border border-black/35 px-3 py-3 font-serif text-xl font-bold leading-none tracking-wide text-[#171106] [font-variant-caps:small-caps] shadow-[0_12px_28px_rgba(0,0,0,0.42)] transition hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:hover:translate-y-0 hover:brightness-110 focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-[#FFF3C4] bg-gradient-to-b from-[#F2D57E] via-[#E0A81E] to-[#C98A10] ${
                    panel.kind === "book" && !result
                      ? "brightness-110 ring-2 ring-[#FFF3C4]/70"
                      : ""
                  }`}
                >
                  Início
                </button>
                <button
                  type="button"
                  onClick={showManifesto}
                  aria-pressed={panel.kind === "manifesto"}
                  className={`rounded-full border border-black/35 px-3 py-3 font-serif text-xl font-bold leading-none tracking-wide text-[#171106] [font-variant-caps:small-caps] shadow-[0_12px_28px_rgba(0,0,0,0.42)] transition hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:hover:translate-y-0 hover:brightness-110 focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-[#FFF3C4] bg-gradient-to-b from-[#F2D57E] via-[#E0A81E] to-[#C98A10] ${
                    panel.kind === "manifesto" ? "brightness-110 ring-2 ring-[#FFF3C4]/70" : ""
                  }`}
                >
                  Manifesto
                </button>
              </div>

            <div
              ref={reelsBoxRef}
                  className="relative flex items-stretch justify-center gap-2 overflow-hidden rounded-[1.35rem] bg-black/25"
                  style={{ height: windowsHeight }}
                  role="img"
                  aria-label={
                    result && landed
                      ? `Livro sorteado: ${result.title}, três capas iguais na linha vencedora`
                      : "Caça-níquel de capas de livros"
                  }
                >
                  <div className="min-w-0 flex-1">
                    <Reel
                      position={leftPos}
                      order={reelOrders[0]}
                      cardWidth={cardWidth}
                      spacing={spacing}
                      highlight={landed && !spinning}
                      highlightOffsets={winCells
                        .filter((cell) => cell.reel === 0)
                        .map((cell) => cell.offset)}
                      onSelect={selectCover}
                      selectable={!spinning}
                      ratios={ratios}
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <Reel
                      position={centerPos}
                      order={reelOrders[1]}
                      cardWidth={cardWidth}
                      spacing={spacing}
                      highlight={landed && !spinning}
                      highlightOffsets={winCells
                        .filter((cell) => cell.reel === 1)
                        .map((cell) => cell.offset)}
                      onSelect={selectCover}
                      selectable={!spinning}
                      ratios={ratios}
                    />
                  </div>
                  <div className="min-w-0 flex-1">
                    <Reel
                      position={rightPos}
                      order={reelOrders[2]}
                      cardWidth={cardWidth}
                      spacing={spacing}
                      highlight={landed && !spinning}
                      highlightOffsets={winCells
                        .filter((cell) => cell.reel === 2)
                        .map((cell) => cell.offset)}
                      onSelect={selectCover}
                      selectable={!spinning}
                      ratios={ratios}
                    />
                  </div>
                  <style>{celebrationCss}</style>
                  <MarqueeLights active={!reducedMotion && (spinning || landed)} fast={spinning} />
                  {/* Resultado: a capa vencedora OCUPA a grade 3x3
                      inteira, com confete dourado, combo e pontos. */}
                  {landed && showWinner && !spinning && result ? (
                    <div className={`absolute inset-0 z-[150] overflow-hidden rounded-[1.35rem] bg-black/70 ${reducedMotion ? "" : "loxias-winner-overlay"}`}>
                      <img
                        src={result.image}
                        alt=""
                        aria-hidden
                        draggable={false}
                        className="absolute inset-0 h-full w-full scale-110 select-none object-cover opacity-35 blur-md"
                      />
                      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_30%,rgba(0,0,0,0.72)_100%)]" />
                      {!reducedMotion ? <GoldenConfetti seed={result.title} /> : null}
                      <div className="relative flex h-full flex-col items-center justify-center px-4 py-3">
                        <div className={`relative max-h-full ${reducedMotion ? "" : "loxias-winner-in loxias-winner-pulse"}`}>
                          <img
                            src={result.image}
                            alt={`Capa de ${result.title}`}
                            draggable={false}
                            className="max-h-[calc(100%-0px)] w-auto max-w-full select-none rounded-xl object-contain shadow-[0_24px_60px_rgba(0,0,0,0.7)] ring-2 ring-[#F2D57E]"
                            style={{ height: Math.max(windowsHeight - 86, 180) }}
                          />
                          {!reducedMotion ? (
                            <span className="pointer-events-none absolute inset-y-0 w-1/3 overflow-hidden rounded-xl" aria-hidden>
                              <span className="loxias-shine absolute inset-y-0 left-0 w-full bg-gradient-to-r from-transparent via-white/35 to-transparent" />
                            </span>
                          ) : null}
                        </div>
                        <p
                          className={`mt-2 text-center font-vitrine text-[clamp(20px,6vw,30px)] font-bold uppercase leading-none tracking-wide text-[#F2D57E] [text-shadow:0_2px_10px_rgba(0,0,0,0.9)] ${reducedMotion ? "" : "loxias-combo-pop"}`}
                          aria-live="polite"
                        >
                          Combo ×3{combo > 1 ? ` · sequência ×${combo}` : ""} · {shownPoints.toLocaleString("pt-BR")} pts
                        </p>
                      </div>
                    </div>
                  ) : null}
                  {/* Traço ligando os três iguais */}
                  {landed && !showWinner && !spinning ? (
                    <svg
                      className={`pointer-events-none absolute inset-0 z-[140] h-full w-full ${reducedMotion ? "" : "loxias-win-line"}`}
                      viewBox={`0 0 ${boxSize.width} ${boxSize.height}`}
                      preserveAspectRatio="none"
                      aria-hidden
                    >
                      <polyline
                        points={winLinePoints}
                        fill="none"
                        stroke="#F2D57E"
                        strokeWidth="3"
                        strokeLinecap="round"
                        opacity="0.85"
                        style={{ filter: "drop-shadow(0 0 8px rgba(242,213,126,0.9))" }}
                      />
                    </svg>
                  ) : null}
            </div>

            {/* Botão único de girar, abaixo da grade 3x3: começa
                "sorteio" e vira "gire novamente" após o 1º giro */}
            <div>
                <button
                  type="button"
                  onClick={() => spin()}
                  disabled={spinning}
                  aria-live="polite"
                  title={hasSpun ? "Girar de novo" : "Girar pela primeira vez"}
                  className="group relative w-full select-none rounded-full border border-black/35 bg-gradient-to-b from-[#F2D57E] via-[#E0A81E] to-[#C98A10] px-6 py-3 text-center font-serif text-xl font-bold leading-none tracking-wide text-[#171106] [font-variant-caps:small-caps] shadow-[0_12px_28px_rgba(0,0,0,0.42)] transition hover:-translate-y-0.5 hover:brightness-110 focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-[#FFF3C4] disabled:cursor-wait"
                >
                  <span className="flex items-center justify-center gap-3">
                    <Dices size={20} aria-hidden className={spinning ? "animate-spin" : ""} />
                    {spinning ? "Girando…" : hasSpun ? "Gire Novamente" : "Sorteio"}
                  </span>
              </button>
            </div>
            </div>
          </div>

          {/* Painel da direita: título, texto e "amostra" / "ir à loja".
              No celular, abaixo da máquina. */}
          <aside
            ref={asideRef}
            className="mx-auto w-full max-w-xl scroll-mt-6 lg:mx-0 lg:max-w-none"
            aria-live="polite"
          >
            {panel.kind === "manifesto" ? (
              <ManifestoAutoScrollPanel
                reducedMotion={reducedMotion}
                height={machineHeight}
              />
            ) : panel.kind === "author" && panel.authorId === "traduzidos" ? (
              <div className={panelShellClass} style={{ height: machineHeight }}>
                <span className="micro-label mb-3 block">Autores</span>
                <h3 className={`${vitrineTitleClass} text-3xl leading-tight`}>
                  Autores Traduzidos
                </h3>
                <p className="mt-3 leading-relaxed text-[#B8B2A6]">
                  Vozes estrangeiras que ecoam em língua portuguesa.
                  Clássicos esquecidos resgatados com fidelidade e cuidado
                  editorial.
                </p>
                <div className="mt-6 space-y-6">
                  {translatedAuthors.map((author) => (
                    <article
                      key={author.id}
                      className="rounded-xl border border-[#C9A04C]/15 bg-[#14100A]/70 p-5"
                    >
                      <h4 className={`${vitrineTitleClass} text-2xl leading-tight`}>
                        {author.name}
                      </h4>
                      {author.originalName ? (
                        <p className="mt-1 text-sm italic text-[#B8B2A6]/70">
                          {author.originalName}
                        </p>
                      ) : null}
                      <p className="mt-2 text-xs uppercase tracking-wider text-[#C9A04C]">
                        {author.nationality} · {author.period}
                      </p>
                      <p className="mt-3 leading-relaxed text-[#D8D2C4]">
                        {author.bio}
                      </p>
                      <ul className="mt-3 space-y-1 text-sm text-[#B8B2A6]">
                        {author.works.map((work) => (
                          <li key={work}>• {work}</li>
                        ))}
                      </ul>
                    </article>
                  ))}
                </div>
                {panelActions}
              </div>
            ) : panel.kind === "author" && authorProfile ? (
              <div
                key={authorProfile.id}
                className={panelShellClass} style={{ height: machineHeight }}
              >
                <AuthorRoulette
                  activeId={authorProfile.id}
                  reducedMotion={reducedMotion}
                />
                <span className="micro-label mb-2 block">Autor</span>
                <h3 className={`${vitrineTitleClass} text-3xl leading-tight`}>
                  {authorProfile.name}
                </h3>
                <p className="mt-2 text-[#C9A04C]">{authorProfile.tagline}</p>
                <p className="mt-5 text-lg font-light leading-relaxed text-[#F4F1EA]">
                  {authorProfile.lead}
                </p>
                {authorProfile.paragraphs.map((paragraph) => (
                  <p
                    key={paragraph.slice(0, 32)}
                    className="mt-4 leading-relaxed text-[#D8D2C4]"
                  >
                    {paragraph}
                  </p>
                ))}
                <div className="mt-6 rounded-lg border border-[#C9A04C]/20 bg-[#14100A]/70 p-5">
                  <h4 className="font-serif text-xl text-[#C9A04C]">
                    {authorProfile.worksHeading}
                  </h4>
                  <ul className="mt-3 space-y-1 text-[#B8B2A6]">
                    {authorProfile.works.map((work) => (
                      <li key={work}>• {work}</li>
                    ))}
                  </ul>
                  {books.filter((b) => b.author === authorProfile.name).length ? (
                    <ul className="mt-4 space-y-2 border-t border-[#C9A04C]/15 pt-4">
                      {books
                        .filter((b) => b.author === authorProfile.name)
                        .map((b) => (
                          <li key={b.id}>
                            <Link
                              to={`/livro/${b.id}`}
                              className="text-[#F4F1EA] underline decoration-[#C9A04C]/50 underline-offset-4 transition-colors hover:text-[#C9A04C]"
                            >
                              {b.title}
                            </Link>
                          </li>
                        ))}
                    </ul>
                  ) : null}
                </div>
                <blockquote className="mt-6 border-l-2 border-[#C9A04C] pl-4 italic leading-relaxed text-[#B8B2A6]">
                  “{authorProfile.quote}”
                </blockquote>
                {panelActions}
              </div>
            ) : !result ? (
              <div
                className={`${panelShellClass} flex flex-col justify-between gap-4`}
                style={{ height: machineHeight }}
              >
                {/* Itens bem distribuídos pela altura da caixa, sem
                    passar do tamanho dela: citação centralizada,
                    convite, título e roleta dos autores. */}
                <p className="text-center font-serif text-lg italic leading-snug text-[#E8C766] drop-shadow-[0_1px_8px_rgba(0,0,0,0.65)]">
                  “A verdade não é luz sem sombra.”
                </p>
                <div className="text-center lg:text-left">
                  <h3 className={`${vitrineTitleClass} text-2xl leading-tight`}>
                    Não sabe o que ler?
                  </h3>
                  <p className="mt-3 leading-relaxed text-[#B8B2A6]">
                    Aperte “Sorteio” e deixe o acaso escolher, clique numa
                    capa da roleta e veja a sinopse aqui, ou ainda escolha
                    entre:
                  </p>
                </div>
                {/* Na linha seguinte, título centralizado e, abaixo,
                    somente Nossos Autores: roleta de três colunas e botão
                    aos clássicos, sem o texto que explica o funcionamento
                    da roleta e sem "amostra"/"ir à loja". */}
                {/* Título e roleta num bloco só, para o
                    justify-between não afastar um do outro: o
                    título fica logo acima das colunas. */}
                <div>
                  <h4
                    className={`${vitrineTitleClass} text-center text-3xl leading-tight`}
                  >
                    Nossos Autores
                  </h4>
                  <AuthorsPanelContent
                    reducedMotion={reducedMotion}
                    onSelect={showAuthor}
                    onRefinedDraw={spin}
                    spinning={spinning}
                    showHeader={false}
                  />
                </div>
              </div>
            ) : (
              <div
                key={result.title}
                className={panelShellClass}
                style={{ height: machineHeight }}
              >
                {book?.genre?.length ? (
                  <span className="micro-label mb-3 block">{book.genre.join(" · ")}</span>
                ) : null}
                <h3 className={`${vitrineTitleClass} text-3xl leading-tight`}>
                  {book?.title ?? result.title}
                </h3>
                {book?.author ? (
                  <p className="mt-2 text-[#C9A04C]">{book.author}</p>
                ) : null}
                <div className="mt-5 max-h-[300px] overflow-y-auto pr-2 lg:max-h-[340px]">
                  <p className="whitespace-pre-line leading-relaxed text-[#D8D2C4]">
                    {book?.synopsis ?? "Sinopse em breve."}
                  </p>
                  {!result.href ? (
                    <p className="mt-3 text-sm uppercase tracking-wider text-[#B8B2A6]">
                      Perfil em breve
                    </p>
                  ) : null}
                </div>
                {panelActions}
              </div>
            )}

          </aside>
        </div>
      </div>
    </section>
  );
}
