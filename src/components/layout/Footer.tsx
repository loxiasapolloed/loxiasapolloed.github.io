import { Link } from 'react-router-dom';
import { Mail } from 'lucide-react';

// Rodapé com navegação essencial e as informações de contato da
// editora (e-mails já usados no formulário de contato e na política
// de privacidade do próprio site).
export function Footer() {
  return (
    <footer className="bg-[#0B0B0D] border-t border-[#C9A04C]/20">
      <div className="max-w-7xl mx-auto px-6 py-10 flex flex-col items-center gap-8">
        <div id="contato" className="flex flex-col items-center gap-3 text-center">
          <span className="micro-label">Contato</span>
          <div className="flex flex-col items-center gap-2 sm:flex-row sm:gap-8">
            <a
              href="mailto:contato@loxiasapollo.com.br"
              className="inline-flex items-center gap-2 text-[#F4F1EA] hover:text-[#C9A04C] transition-colors"
            >
              <Mail size={16} aria-hidden className="text-[#C9A04C]" />
              contato@loxiasapollo.com.br
            </a>
            <a
              href="mailto:loxias.apollo.ed@gmail.com"
              className="inline-flex items-center gap-2 text-[#F4F1EA] hover:text-[#C9A04C] transition-colors"
            >
              <Mail size={16} aria-hidden className="text-[#C9A04C]" />
              loxias.apollo.ed@gmail.com
            </a>
          </div>
          <p className="max-w-xl text-sm leading-relaxed text-[#B8B2A6]">
            Manuscritos e parcerias são bem-vindos. Respondemos em até 48
            horas úteis.
          </p>
          <p className="text-xs uppercase tracking-[0.18em] text-[#C9A04C]/80">
            Site em construção
          </p>
        </div>
        <nav className="flex flex-wrap items-center justify-center gap-x-8 gap-y-3">
          <Link to="/privacidade" className="text-[#B8B2A6] hover:text-[#C9A04C] transition-colors text-sm uppercase tracking-wider">
            Privacidade
          </Link>
        </nav>
        <div className="flex flex-col md:flex-row items-center justify-between gap-3 w-full border-t border-[#C9A04C]/10 pt-6">
          <p className="text-[#B8B2A6] text-xs">
            © 2026 Loxias Apollo. Todos os direitos reservados.
          </p>
          <p className="font-sans text-xs font-medium tracking-[0.18em] uppercase text-[#F4F1EA]">
            Loxias Apollo
          </p>
        </div>
      </div>
    </footer>
  );
}
