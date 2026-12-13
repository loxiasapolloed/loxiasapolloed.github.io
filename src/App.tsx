import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, useLocation, Link } from 'react-router-dom';
import { Header } from './components/layout/Header';
import { Footer } from './components/layout/Footer';
import { BookPage } from './pages/BookPage';
import { LojaPage } from './pages/LojaPage';
import { BlogPage } from './pages/BlogPage';
import { ManifestoPage } from './pages/ManifestoPage';
import { GustavoTovoPage } from './pages/authors/GustavoTovoPage';
import { SamanthaTovoPage } from './pages/authors/SamanthaTovoPage';
import { MiraAndorPage } from './pages/authors/MiraAndorPage';
import { TranslatedAuthorsPage } from './pages/TranslatedAuthorsPage';
import { PrivacyPolicyPage } from './pages/PrivacyPolicyPage';

import { VitrineCacaNiquel } from './sections/VitrineCacaNiquel';

// Home dinâmica: o cabeçalho do caça-níquel é o cabeçalho da página
// (arqueiro integral com logo, slogan e título no centro). Manifesto
// e perfil de cada autor aparecem no mesmo painel da sinopse dos
// livros, sem popup e sem página separada. Contato no rodapé.

// ScrollToTop component
function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

function App() {
  return (
    <BrowserRouter basename="/">
      <ScrollToTop />
      <div className="min-h-screen bg-dark text-cream flex flex-col">
        <Header />

        <main className="flex-grow">
          <Routes>
            <Route
              path="/"
              element={
                <>
                  <div id="top" />
                  <div id="catalogo" />
                  <VitrineCacaNiquel />
                </>
              }
            />
            <Route path="/livro/:id" element={<BookPage />} />
            <Route path="/loja" element={<LojaPage />} />
            <Route path="/blog" element={<BlogPage />} />
            <Route path="/manifesto" element={<ManifestoPage />} />
            <Route path="/autores/gustavo-tovo" element={<GustavoTovoPage />} />
            <Route path="/autores/samantha-tovo" element={<SamanthaTovoPage />} />
            <Route path="/autores/mira-andor" element={<MiraAndorPage />} />
            <Route path="/autores/traduzidos" element={<TranslatedAuthorsPage />} />
            <Route path="/privacidade" element={<PrivacyPolicyPage />} />
            <Route
              path="*"
              element={
                <div className="text-center py-32">
                  <h1 className="font-serif text-4xl text-gold mb-4">Página não encontrada</h1>
                  <Link to="/" className="text-stone hover:text-gold">Voltar para a home</Link>
                </div>
              }
            />
          </Routes>
        </main>

        <Footer />
      </div>
    </BrowserRouter>
  );
}

export default App;
