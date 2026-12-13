import { Link, useParams } from "react-router-dom";
import { books } from "../data/books";
import {
  ArrowLeft,
  BookOpen,
  Clock,
  ExternalLink,
  FileText,
  Globe,
  ShoppingCart,
} from "lucide-react";

// Perfil de cada livro, na estrutura da antiga vitrine da home:
// fundo com imagem, card grande com a capa à esquerda (selos sobre ela)
// e gênero, título, autor, sinopse e botões à direita. Abaixo do card,
// ficha técnica e onde comprar.
export function BookPage() {
  const { id } = useParams();
  const book = books.find((b) => b.id === id);

  if (!book) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-dark text-cream">
        <div className="mx-auto max-w-md px-4 text-center">
          <h1 className="mb-4 font-serif text-3xl text-gold">
            Livro não encontrado
          </h1>
          <p className="mb-8 text-stone">
            O livro que você está procurando não está disponível na vitrine.
          </p>
          <Link
            to="/#catalogo"
            className="inline-flex items-center gap-2 rounded-full border border-black/35 bg-gradient-to-b from-[#F2D57E] via-[#E0A81E] to-[#C98A10] px-6 py-3 font-serif text-xl font-bold leading-none tracking-wide text-[#171106] [font-variant-caps:small-caps] shadow-[0_12px_28px_rgba(0,0,0,0.42)] transition hover:-translate-y-0.5 hover:brightness-110 focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-[#FFF3C4] motion-reduce:transition-none motion-reduce:hover:translate-y-0"
          >
            <ArrowLeft size={16} />
            Voltar para a vitrine
          </Link>
        </div>
      </div>
    );
  }

  const buyLinks = book.buyLinks ?? {};
  // Placeholders ("..." ou "/teste/") não são loja de verdade.
  const real = (url?: string) =>
    url && !url.includes("...") && !url.includes("/teste/")
      ? url
      : undefined;
  const amazon = real(buyLinks.amazon);
  const kindle = real(buyLinks.kindle);
  const kobo = real(buyLinks.kobo);
  const googlePlay = real(buyLinks.googlePlay);
  const editora = real(buyLinks.editora);

  return (
    <section className="relative overflow-hidden bg-[#0B0B0D] py-16">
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
        <Link
          to="/#catalogo"
          className="group mb-10 inline-flex items-center gap-2 text-stone transition-colors hover:text-gold"
        >
          <ArrowLeft
            size={18}
            className="transition-transform group-hover:-translate-x-1"
          />
          <span className="text-sm uppercase tracking-wider">
            Voltar à vitrine
          </span>
        </Link>

        {/* Card principal, estrutura da vitrine */}
        <div className="overflow-hidden rounded-2xl border border-[#2a2a35] bg-[#1a1a1a]/90 shadow-2xl backdrop-blur-sm">
          <div className="grid gap-0 lg:grid-cols-5">
            {/* Capa, inteira e na proporção dela */}
            <div className="relative flex items-center justify-center bg-gradient-to-br from-[#2a2a35] to-[#1a1a20] p-8 lg:col-span-3 lg:min-h-[560px]">
              <img
                src={book.coverImage}
                alt={`Capa de ${book.title}`}
                className="max-h-[640px] w-auto max-w-full object-contain shadow-2xl"
              />
              <div className="absolute left-6 top-6 flex flex-wrap gap-2">
                {book.isNew && (
                  <span className="rounded-full bg-[#C9A04C] px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-[#0B0B0D] shadow-lg">
                    ✨ Lançamento
                  </span>
                )}
                {book.isTranslation && (
                  <span className="rounded-full border border-[#C9A04C] bg-[#0B0B0D]/80 px-3 py-1.5 text-xs font-bold uppercase tracking-wider text-[#C9A04C] backdrop-blur">
                    Tradução
                  </span>
                )}
              </div>
            </div>

            {/* Informações */}
            <div className="flex flex-col justify-center p-8 lg:col-span-2 lg:p-12">
              <div className="mb-2 flex flex-wrap gap-x-3 gap-y-1">
                {book.genre.map((g) => (
                  <span
                    key={g}
                    className="text-sm uppercase tracking-wider text-[#C9A04C]"
                  >
                    {g}
                  </span>
                ))}
              </div>

              <h1 className="mb-3 font-serif text-3xl leading-tight text-[#F4F1EA] lg:text-4xl">
                {book.title}
              </h1>
              {book.subtitle && (
                <p className="mb-3 font-serif text-xl italic text-cream/80">
                  {book.subtitle}
                </p>
              )}
              <p className="mb-6 text-lg italic text-[#B8B2A6]">
                por {book.author}
              </p>

              <p className="mb-8 whitespace-pre-line leading-relaxed text-[#B8B2A6]/80">
                {book.synopsis || "Sinopse em breve."}
              </p>

              <div className="mt-auto flex flex-col gap-3 sm:flex-row">
                {book.sampleUrl && (
                  <a
                    href={book.sampleUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-center gap-2 rounded-full border border-black/35 bg-gradient-to-b from-[#F2D57E] via-[#E0A81E] to-[#C98A10] px-3 py-3 text-center font-serif text-xl font-bold leading-none tracking-wide text-[#171106] [font-variant-caps:small-caps] shadow-[0_12px_28px_rgba(0,0,0,0.42)] transition hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:hover:translate-y-0 hover:brightness-110 focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-[#FFF3C4]"
                  >
                    <Clock size={18} />
                    Ler amostra
                  </a>
                )}
                {hasBuyLinks && (
                  <a
                    href="#comprar"
                    className="flex items-center justify-center gap-2 rounded-full border border-black/35 bg-gradient-to-b from-[#F2D57E] via-[#E0A81E] to-[#C98A10] px-3 py-3 text-center font-serif text-xl font-bold leading-none tracking-wide text-[#171106] [font-variant-caps:small-caps] shadow-[0_12px_28px_rgba(0,0,0,0.42)] transition hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:hover:translate-y-0 hover:brightness-110 focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-[#FFF3C4]"
                  >
                    <ShoppingCart size={18} />
                    Onde comprar
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Ficha técnica */}
        {(book.pages || book.year || book.isbn || book.dimensions || book.format) && (
          <div className="mt-12 border-y border-gold/20 py-6">
            <h2 className="mb-4 font-serif text-xl text-cream">
              Ficha técnica
            </h2>
            <div className="grid max-w-xl grid-cols-2 gap-4 text-sm">
              {book.pages && (
                <>
                  <span className="text-stone/60">Páginas</span>
                  <span className="text-cream">{book.pages}</span>
                </>
              )}
              {book.year && (
                <>
                  <span className="text-stone/60">Ano</span>
                  <span className="text-cream">{book.year}</span>
                </>
              )}
              {book.isbn && (
                <>
                  <span className="text-stone/60">ISBN</span>
                  <span className="font-mono text-xs text-cream">
                    {book.isbn}
                  </span>
                </>
              )}
              {book.dimensions && (
                <>
                  <span className="text-stone/60">Dimensões</span>
                  <span className="text-cream">{book.dimensions}</span>
                </>
              )}
              {book.format && (
                <>
                  <span className="text-stone/60">Formato</span>
                  <span className="text-cream">{book.format}</span>
                </>
              )}
            </div>
          </div>
        )}

        {/* Onde comprar: a venda será pela Shopee; por enquanto a
            página modelo /loja, levando este livro. */}
        <div id="comprar" className="mt-12">
            <h2 className="mb-4 font-serif text-xl text-cream">
              Onde comprar
            </h2>
            <div className="grid max-w-2xl gap-3 sm:grid-cols-2">
              <Link
                to={`/loja?livro=${encodeURIComponent(book.id)}`}
                className="flex items-center justify-center gap-2 rounded-full border border-black/35 bg-gradient-to-b from-[#F2D57E] via-[#E0A81E] to-[#C98A10] px-3 py-3 text-center font-serif text-xl font-bold leading-none tracking-wide text-[#171106] [font-variant-caps:small-caps] shadow-[0_12px_28px_rgba(0,0,0,0.42)] transition hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:hover:translate-y-0 hover:brightness-110 focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-[#FFF3C4] sm:col-span-2"
              >
                <ShoppingCart size={16} />
                Ir à loja
              </Link>
              {amazon && (
                <a
                  href={amazon}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 rounded-full border border-black/35 bg-gradient-to-b from-[#F2D57E] via-[#E0A81E] to-[#C98A10] px-3 py-3 text-center font-serif text-xl font-bold leading-none tracking-wide text-[#171106] [font-variant-caps:small-caps] shadow-[0_12px_28px_rgba(0,0,0,0.42)] transition hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:hover:translate-y-0 hover:brightness-110 focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-[#FFF3C4]"
                >
                  <ShoppingCart size={16} />
                  Amazon
                </a>
              )}
              {kindle && (
                <a
                  href={kindle}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 rounded-full border border-black/35 bg-gradient-to-b from-[#F2D57E] via-[#E0A81E] to-[#C98A10] px-3 py-3 text-center font-serif text-xl font-bold leading-none tracking-wide text-[#171106] [font-variant-caps:small-caps] shadow-[0_12px_28px_rgba(0,0,0,0.42)] transition hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:hover:translate-y-0 hover:brightness-110 focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-[#FFF3C4]"
                >
                  <BookOpen size={16} />
                  Kindle
                </a>
              )}
              {kobo && (
                <a
                  href={kobo}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 rounded-full border border-black/35 bg-gradient-to-b from-[#F2D57E] via-[#E0A81E] to-[#C98A10] px-3 py-3 text-center font-serif text-xl font-bold leading-none tracking-wide text-[#171106] [font-variant-caps:small-caps] shadow-[0_12px_28px_rgba(0,0,0,0.42)] transition hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:hover:translate-y-0 hover:brightness-110 focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-[#FFF3C4]"
                >
                  <BookOpen size={16} />
                  Kobo
                </a>
              )}
              {googlePlay && (
                <a
                  href={googlePlay}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 rounded-full border border-black/35 bg-gradient-to-b from-[#F2D57E] via-[#E0A81E] to-[#C98A10] px-3 py-3 text-center font-serif text-xl font-bold leading-none tracking-wide text-[#171106] [font-variant-caps:small-caps] shadow-[0_12px_28px_rgba(0,0,0,0.42)] transition hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:hover:translate-y-0 hover:brightness-110 focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-[#FFF3C4]"
                >
                  <Globe size={16} />
                  Google Play
                </a>
              )}
              {editora && (
                <a
                  href={editora}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center justify-center gap-2 rounded-full border border-black/35 bg-gradient-to-b from-[#F2D57E] via-[#E0A81E] to-[#C98A10] px-3 py-3 text-center font-serif text-xl font-bold leading-none tracking-wide text-[#171106] [font-variant-caps:small-caps] shadow-[0_12px_28px_rgba(0,0,0,0.42)] transition hover:-translate-y-0.5 motion-reduce:transition-none motion-reduce:hover:translate-y-0 hover:brightness-110 focus-visible:outline focus-visible:outline-4 focus-visible:outline-offset-2 focus-visible:outline-[#FFF3C4] sm:col-span-2"
                >
                  <ShoppingCart size={16} />
                  Compre direto da editora
                </a>
              )}
            </div>
        </div>

        {book.sampleUrl ? (
          <p className="pt-10 text-sm text-stone/60">
            <a
              href={book.sampleUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-gold hover:text-cream"
            >
              <FileText size={16} />
              Amostra em PDF
              <ExternalLink size={14} />
            </a>
          </p>
        ) : (
          <p className="pt-10 text-sm text-stone/50">
            Amostra em PDF disponível em breve.
          </p>
        )}
      </div>
    </section>
  );
}
