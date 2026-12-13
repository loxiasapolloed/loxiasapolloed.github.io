// src/data/covers.ts
// As 25 capas reais de public/images/books/ (itens ocultos ignorados),
// com a proporção largura/altura medida de cada arquivo, para nenhum
// cartão esticar ou distorcer a capa. `href` só existe quando o livro
// já tem perfil em /livro/:id (src/data/books.ts).

export interface CoverItem {
  title: string;
  image: string;
  alt: string;
  href?: string;
  /** largura / altura reais do arquivo da capa */
  aspectRatio: number;
  width: number;
  height: number;
}

const cover = (filename: string) =>
  `${import.meta.env.BASE_URL}images/books/${encodeURIComponent(filename)}`;

export const covers: CoverItem[] = [
  { title: "Afelandra — Volume I", image: cover("1-afelandra.png"), alt: "Capa de Afelandra — Volume I", href: "/livro/1-afelandra", aspectRatio: 1024 / 1536, width: 1024, height: 1536 },
  { title: "Afelandra — Volume II", image: cover("2-afelandra.webp"), alt: "Capa de Afelandra — Volume II", href: "/livro/2-afelandra", aspectRatio: 2845 / 4064, width: 2845, height: 4064 },
  { title: "Afelandra — Volume III", image: cover("3-afelandra.webp"), alt: "Capa de Afelandra — Volume III", href: "/livro/3-afelandra", aspectRatio: 2804 / 4085, width: 2804, height: 4085 },
  { title: "Afelandra — Volume IV", href: "/livro/4-afelandra", image: cover("4-afelandra.png"), alt: "Capa de Afelandra — Volume IV", aspectRatio: 1040 / 1513, width: 1040, height: 1513 },
  { title: "A História dos Abderitas", href: "/livro/historia-dos-abderitas", image: cover(" a história dos abderitas.png"), alt: "Capa de A História dos Abderitas", aspectRatio: 2533 / 3561, width: 2533, height: 3561 },
  { title: "Caderneta Azul", href: "/livro/caderneta-azul", image: cover("caderneta azul.png"), alt: "Capa de Caderneta Azul", aspectRatio: 1023 / 1537, width: 1023, height: 1537 },
  { title: "Como Me Perdi no Centro de Porto Alegre", href: "/livro/como-me-perdi", image: cover("Como me perdi no centro de porto alegre.png"), alt: "Capa de Como Me Perdi no Centro de Porto Alegre", aspectRatio: 1141 / 1695, width: 1141, height: 1695 },
  { title: "Diário de Cassandra", image: cover("diario-cassandra.webp"), alt: "Capa de Diário de Cassandra", href: "/livro/diario-cassandra", aspectRatio: 941 / 1494, width: 941, height: 1494 },
  { title: "Diário de Agnes", href: "/livro/diario-agnes", image: cover("diário de agnes.png"), alt: "Capa de Diário de Agnes", aspectRatio: 1487 / 2133, width: 1487, height: 2133 },
  { title: "Enzo — Livro 1", image: cover("enzo1.jpg"), alt: "Capa de Enzo — Livro 1", href: "/livro/enzo1", aspectRatio: 1760 / 2506, width: 1760, height: 2506 },
  { title: "Enzo — Livro 2", image: cover("enzo2.jpg"), alt: "Capa de Enzo — Livro 2", href: "/livro/enzo2", aspectRatio: 564 / 800, width: 564, height: 800 },
  { title: "Enzo — Livro 3", image: cover("enzo3.jpg"), alt: "Capa de Enzo — Livro 3", href: "/livro/enzo3", aspectRatio: 564 / 800, width: 564, height: 800 },
  { title: "Eros, o Fora da Lei", href: "/livro/eros-fora-da-lei", image: cover("Eros o fora da lei.png"), alt: "Capa de Eros, o Fora da Lei", aspectRatio: 1023 / 1537, width: 1023, height: 1537 },
  { title: "A Floresta dos Deuses", image: cover("floresta dos deuses.webp"), alt: "Capa de A Floresta dos Deuses", href: "/livro/forest", aspectRatio: 680 / 869, width: 680, height: 869 },
  { title: "Gravações de Gabi", href: "/livro/gravacoes-gabi", image: cover("Gravações de Gabi.png"), alt: "Capa de Gravações de Gabi", aspectRatio: 1473 / 2133, width: 1473, height: 2133 },
  { title: "Insaciabilidade — Volume I", image: cover("I-insaciabilidade.webp"), alt: "Capa de Insaciabilidade — Volume I", href: "/livro/I-insaciabilidade", aspectRatio: 871 / 1330, width: 871, height: 1330 },
  { title: "Insaciabilidade — Volume II", image: cover("II-insaciabilidade.webp"), alt: "Capa de Insaciabilidade — Volume II", href: "/livro/II-insaciabilidade", aspectRatio: 862 / 1330, width: 862, height: 1330 },
  { title: "Kappa ou Mandarine", href: "/livro/kappa-ou-mandarine", image: cover("kappa ou mandarine.png"), alt: "Capa de Kappa ou Mandarine", aspectRatio: 1914 / 2797, width: 1914, height: 2797 },
  { title: "Koré", href: "/livro/kore", image: cover("koré capa3.png"), alt: "Capa de Koré", aspectRatio: 2079 / 2953, width: 2079, height: 2953 },
  { title: "Crônicas de uma Lavanderia", image: cover("lavanderia.webp"), alt: "Capa de Crônicas de uma Lavanderia", href: "/livro/lavanderia", aspectRatio: 794 / 1123, width: 794, height: 1123 },
  { title: "De Lóxias à Musa da Noite", image: cover("musadanoite.webp"), alt: "Capa de De Lóxias à Musa da Noite", href: "/livro/musadanoite", aspectRatio: 941 / 1494, width: 941, height: 1494 },
  { title: "A Ovelha Pink", image: cover("ovelhapink.webp"), alt: "Capa de A Ovelha Pink", href: "/livro/ovelha-pink", aspectRatio: 3950 / 3956, width: 3950, height: 3956 },
  { title: "Peônias", image: cover("Peonias.webp"), alt: "Capa de Peônias", href: "/livro/Peonias", aspectRatio: 774 / 1107, width: 774, height: 1107 },
  { title: "O Poeta e o Tigre", image: cover("poeta-tigre.webp"), alt: "Capa de O Poeta e o Tigre", href: "/livro/poeta-tigre", aspectRatio: 794 / 1123, width: 794, height: 1123 },
  { title: "Riso em Vermelho", href: "/livro/riso-em-vermelho", image: cover("Riso em vermelho.png"), alt: "Capa de Riso em Vermelho", aspectRatio: 3662 / 6033, width: 3662, height: 6033 },
];
