import { useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { ArrowLeft, ShoppingBag } from "lucide-react";
import { useReducedMotion } from "motion/react";
import { books, type Book } from "@/data/books";

// Página MODELO da loja, a pedido do Tavo: a venda será feita toda
// pela Shopee (a Shopee não permite incorporar a loja em iframe num
// site externo; o caminho é o link externo para a loja/produto).
// Por enquanto esta página existe para a loja não ficar pendente:
// nenhum login funciona, nenhuma credencial é coletada e nenhum
// botão de compra aponta para fora enquanto não houver link real
// da Shopee em src/data/books.ts (buyLinks.shopee).

const titleClass =
  "bg-gradient-to-b from-white via-[#FFF3C4] to-[#E8C766] bg-clip-text font-vitrine font-bold uppercase tracking-wide text-transparent [filter:drop-shadow(0_2px_3px_rgba(0,0,0,0.75))_drop-shadow(0_6px_18px_rgba(0,0,0,0.55))]";

const isRealExternalUrl = (url?: string) =>
  Boolean(url && !url.includes("...") && !url.includes("/teste/"));

function GoogleMark() {
  return (
    <svg width="20" height="20" viewBox="0 0 48 48" aria-hidden focusable="false">
      <path fill="#FFC107" d="M43.6 20.1H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 8 3l5.7-5.7C34.3 6.1 29.3 4 24 4 13 4 4 13 4 24s9 20 20 20 20-9 20-20c0-1.3-.1-2.6-.4-3.9z" />
      <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 8 3l5.7-5.7C34.3 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
      <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
      <path fill="#1976D2" d="M43.6 20.1H42V20H24v8h11.3c-.8 2.3-2.3 4.3-4.1 5.6l6.2 5.2C36.9 39.2 44 34 44 24c0-1.3-.1-2.6-.4-3.9z" />
    </svg>
  );
}

function ProductCard({ book, highlighted }: { book: Book; highlighted?: boolean }) {
  const shopeeUrl = isRealExternalUrl(book.buyLinks?.shopee)
    ? book.buyLinks.shopee
    : undefined;
  return (
    <article
      className={`flex flex-col rounded-[1.25rem] bg-black/45 p-4 shadow-[0_18px_44px_rgba(0,0,0,0.42)] backdrop-blur-[2px] ${
        highlighted
          ? "ring-2 ring-[#E8C766]"
          : "ring-1 ring-white/15"
      }`}
    >
      <div className="flex h-64 items-center justify-center overflow-hidden rounded-lg bg-black/35">
        <img
          src={book.coverImage}
          alt={`Capa de ${book.title}`}
          loading="lazy"
          className="max-h-full max-w-full object-contain"
        />
      </div>
      {highlighted ? (
        <p className="mt-3 text-xs font-semibold uppercase tracking-[0.18em] text-[#E8C766]">
          Você veio da vitrine
        </p>
      ) : null}
      <h3 className={`${titleClass} mt-2 text-lg leading-tight`}>{book.title}</h3>
      <p className="mt-1 font-serif text-base italic text-[#E8C766]">{book.author}</p>
      <div className="mt-auto pt-4">
        {shopeeUrl ? (
          <a
            href={shopeeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-12 items-center justify-center gap-2 rounded-full border border-black/35 bg-gradient-to-b from-[#F2D57E] via-[#E0A81E] to-[#C98A10] px-5 py-3 text-center font-serif text-lg font-bold leading-none tracking-wide text-[#171106] [font-variant-caps:small-caps] shadow-[0_12px_28px_rgba(0,0,0,0.42)] transition hover:-translate-y-0.5 hover:brightness-110 focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-[#FFF3C4] motion-reduce:transition-none motion-reduce:hover:translate-y-0"
          >
            <ShoppingBag size={18} aria-hidden />
            Comprar na Shopee
          </a>
        ) : (
          <button
            type="button"
            disabled
            title="Link da Shopee ainda não cadastrado para este livro"
            className="flex min-h-12 w-full cursor-not-allowed items-center justify-center gap-2 rounded-full border border-black/35 bg-gradient-to-b from-[#F2D57E]/45 via-[#E0A81E]/45 to-[#C98A10]/45 px-5 py-3 text-center font-serif text-lg font-bold leading-none tracking-wide text-[#171106]/70 [font-variant-caps:small-caps] shadow-[0_12px_28px_rgba(0,0,0,0.42)]"
          >
            <ShoppingBag size={18} aria-hidden />
            Comprar na Shopee · em breve
          </button>
        )}
        <Link
          to={`/livro/${book.id}`}
          className="mt-3 inline-flex min-h-11 items-center text-sm uppercase tracking-wider text-[#E8C766] underline decoration-[#C9A04C]/50 underline-offset-4 transition-colors hover:text-[#F4F1EA]"
        >
          Ver perfil do livro
        </Link>
      </div>
    </article>
  );
}

export function LojaPage() {
  const [params] = useSearchParams();
  const [loginNotice, setLoginNotice] = useState(false);
  const reducedMotion = useReducedMotion();
  const selectedId = params.get("livro");
  const orderedBooks = useMemo(() => {
    if (!selectedId) return books;
    const selected = books.find((b) => b.id === selectedId);
    if (!selected) return books;
    return [selected, ...books.filter((b) => b.id !== selectedId)];
  }, [selectedId]);
  const archerImage = `${import.meta.env.BASE_URL}images/bg/${
    reducedMotion ? "5-estatico.webp" : "5.webp"
  }`;

  return (
    <section className="relative isolate overflow-hidden bg-[#0B0B0D] pb-16 pt-24 sm:pt-28" aria-label="Loja">
      <div className="absolute inset-0 -z-10" aria-hidden>
        <img
          src={archerImage}
          alt=""
          draggable={false}
          className="h-full w-full select-none object-cover object-[62%_center] opacity-95 lg:object-center"
        />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(255,255,255,0.10)_0%,rgba(0,0,0,0.28)_30%,rgba(11,11,13,0.94)_72%,rgba(11,11,13,0.98)_100%)]" />
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(0,0,0,0.38)_0%,transparent_45%,rgba(0,0,0,0.34)_100%)]" />
      </div>

      <div className="relative mx-auto w-full max-w-7xl px-4 sm:px-6 lg:px-8">
        <Link
          to="/"
          className="inline-flex min-h-11 items-center gap-2 rounded-full border border-black/35 bg-gradient-to-b from-[#F2D57E] via-[#E0A81E] to-[#C98A10] px-5 py-2 font-serif text-lg font-bold leading-none tracking-wide text-[#171106] [font-variant-caps:small-caps] shadow-[0_12px_28px_rgba(0,0,0,0.42)] transition hover:-translate-y-0.5 hover:brightness-110 motion-reduce:transition-none motion-reduce:hover:translate-y-0 focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-[#FFF3C4]"
        >
          <ArrowLeft size={18} aria-hidden />
          Voltar à vitrine
        </Link>

        <div className="mx-auto mt-8 max-w-3xl rounded-[1.75rem] bg-black/45 p-6 text-center shadow-[0_24px_60px_rgba(0,0,0,0.45)] ring-1 ring-white/15 backdrop-blur-[2px] sm:p-10">
          <h1 className={`${titleClass} text-4xl sm:text-5xl`}>Loja</h1>
          <p className="mx-auto mt-5 max-w-[62ch] text-lg leading-relaxed text-[#F4F1EA]">
            A venda dos livros será feita pela Shopee: você escolhe o
            título aqui e conclui a compra lá, com pagamento e entrega
            pela plataforma.
          </p>
          <p className="mx-auto mt-3 max-w-[62ch] leading-relaxed text-[#E8C766]">
            Esta é uma página modelo. A loja ainda está em construção e
            nenhum botão de compra está ativo.
          </p>

          <button
            type="button"
            onClick={() => setLoginNotice(true)}
            aria-describedby={loginNotice ? "loja-login-aviso" : undefined}
            className="mx-auto mt-7 flex min-h-12 items-center justify-center gap-3 rounded-full bg-white px-6 py-3 font-sans text-base font-medium text-[#3c4043] shadow-[0_12px_28px_rgba(0,0,0,0.42)] transition hover:bg-[#f8f9fa] focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-[#FFF3C4] motion-reduce:transition-none"
          >
            <GoogleMark />
            Entrar com Google
          </button>
          {loginNotice ? (
            <p
              id="loja-login-aviso"
              role="status"
              className="mx-auto mt-4 max-w-[55ch] rounded-xl bg-black/55 px-4 py-3 text-[#FFF3C4] ring-1 ring-[#C9A04C]/40"
            >
              O login com Google entra quando a loja abrir. Site em
              construção: por enquanto nada é coletado e nenhuma conta é
              acessada.
            </p>
          ) : null}
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {orderedBooks.map((book) => (
            <ProductCard
              key={book.id}
              book={book}
              highlighted={book.id === selectedId}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
