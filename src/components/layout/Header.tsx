import { Link, useLocation } from 'react-router-dom';

// Na home não há barra de site separada: o cabeçalho do caça-níquel
// (arqueiro integral com logo, slogan e título no centro) é o
// cabeçalho da página. Nas demais páginas, só o logo, sem nome em
// texto (a imagem já mostra "LOXÍAS APOLLO") e sem itens de
// navegação, levando de volta ao topo da home.
export function Header() {
  const location = useLocation();

  if (location.pathname === '/') return null;

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50 bg-gradient-to-b from-black/55 via-black/25 to-transparent">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex h-16 items-center md:h-20">
          <Link
            to="/"
            aria-label="Loxias Apollo — voltar ao topo"
            onClick={(e) => {
              if (location.pathname === '/') {
                e.preventDefault();
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }
            }}
            className="pointer-events-auto cursor-pointer"
          >
            <img
              src={`${import.meta.env.BASE_URL}images/logo.svg`}
              alt="Loxias Apollo"
              className="h-12 w-auto drop-shadow-[0_2px_10px_rgba(0,0,0,0.9)] md:h-20"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
          </Link>
        </div>
      </div>
    </header>
  );
}
