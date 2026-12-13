// Perfis de autores exibidos no painel da vitrine (o mesmo espaço da
// sinopse dos livros), sem navegar para página separada. O conteúdo
// vem das páginas de autor já existentes no projeto.

export type AuthorId =
  | "mira-andor"
  | "samantha-tovo"
  | "gustavo-tovo"
  | "traduzidos";

const BASE_URL = import.meta.env.BASE_URL;

export interface AuthorProfile {
  id: AuthorId;
  name: string;
  detail: string;
  initial: string;
  /** Foto do autor na roleta (provisória; 600×750, 4:5 — substituir o arquivo por foto real no mesmo tamanho/proporção). */
  image: string;
  imageAlt: string;
  imageCaption: string;
  tagline: string;
  lead: string;
  paragraphs: string[];
  worksHeading: string;
  works: string[];
  quote: string;
}

export const authorProfiles: AuthorProfile[] = [
  {
    id: "mira-andor",
    name: "Mira Andor",
    detail: "Trilogia Afelandra",
    initial: "M",
    image: `${BASE_URL}images/authors/mira.jpg`,
    imageAlt: "Foto provisória de Mira Andor",
    imageCaption: "Foto provisória",
    tagline: "Fantasia Épica • Trilogia Afelandra",
    lead: "Arquiteta de mundos, criadora de mitologias que ecoam as perguntas mais antigas da humanidade.",
    paragraphs: [
      "Mira Andor é a mente por trás da Trilogia Afelandra, saga de fantasia épica que constrói universos complexos onde magia, política e existencialismo se entrelaçam. Sua escrita é marcada pela construção meticulosa de sistemas mágicos coerentes e por personagens que carregam o peso de escolhas impossíveis.",
      "Formada em Filosofia, Mira traz para a fantasia questões éticas e metafísicas que transcendem o gênero, criando narrativas que funcionam tanto como aventura quanto como meditação sobre poder, identidade e liberdade. O mundo de Afelandra nasceu de dez anos de worldbuilding, resultando em uma mitologia própria com línguas construídas, genealogias reais e mapas geologicamente plausíveis.",
    ],
    worksHeading: "Obras na Loxias Apollo",
    works: ["Trilogia Afelandra — Volume 1 (3 amostras disponíveis)"],
    quote:
      "A fantasia não é fuga da realidade, mas amplificação de suas possibilidades — um laboratório onde testamos o que somos capazes de ser.",
  },
  {
    id: "samantha-tovo",
    name: "Samantha Tovo",
    detail: "Diário de Cassandra",
    initial: "S",
    image: `${BASE_URL}images/authors/samantha.jpg`,
    imageAlt: "Foto provisória de Samantha Tovo",
    imageCaption: "Foto provisória",
    tagline: "Tradução & Poesia • O Poeta e o Tigre",
    lead: "Tradutora e poeta, dedicada à ponte entre línguas e culturas através da palavra sensível.",
    paragraphs: [
      "Samantha Tovo é responsável pela tradução de O Poeta e o Tigre, obra que marca a entrada da Loxias Apollo no universo da poesia estrangeira. Sua abordagem tradutória privilegia a fidelidade ao espírito original, respeitando a musicalidade e o silêncio do poema.",
      "Formada em Letras, Samantha desenvolve pesquisa nas áreas de Teoria da Tradução e Estudos Comparados, com ênfase na poesia contemporânea. Sua própria produção poética, embora ainda inédita em livro, circula em revistas literárias e cadernos de cultura.",
    ],
    worksHeading: "Traduções na Loxias Apollo",
    works: ["O Poeta e o Tigre — tradução e apresentação"],
    quote:
      "Traduzir poesia é dançar na ponta de uma agulha: um desvio e perde-se o equilíbrio, a pressão exata e não se perfura o véu.",
  },
  {
    id: "gustavo-tovo",
    name: "Gustavo Tovo",
    detail: "Série Brasil Colônia",
    initial: "G",
    image: `${BASE_URL}images/authors/gustavo.jpg`,
    imageAlt: "Foto provisória de Gustavo Tovo",
    imageCaption: "Foto provisória",
    tagline: "Ficção Histórica • Série Brasil Colônia",
    lead: "Escritor e pesquisador dedicado à recuperação de narrativas esquecidas da história brasileira.",
    paragraphs: [
      "Gustavo Tovo desenvolveu a Série Brasil Colônia, um projeto de ficção histórica que mergulha nas contradições, violências e resistências do período colonial brasileiro. Sua escrita é marcada pelo rigor documental aliado à sensibilidade literária, criando personagens complexos que habitam as interseções entre o poder colonial e as culturas indígenas e africanas.",
      "Formado em História, Tovo dedica-se a desenterrar vozes silenciadas pelos manuais oficiais, buscando nas cartas, nos processos judiciais e nos registros eclesiásticos as histórias de quem viveu, amou e resistiu durante os séculos de dominação portuguesa.",
    ],
    worksHeading: "Obras na Loxias Apollo",
    works: ["Série Brasil Colônia (em andamento)"],
    quote:
      "A ficção histórica é uma forma de justiça: dar voz a quem a história oficial tentou silenciar.",
  },
];

export interface TranslatedAuthor {
  id: string;
  name: string;
  originalName?: string;
  nationality: string;
  period: string;
  bio: string;
  works: string[];
}

export const translatedAuthors: TranslatedAuthor[] = [
  {
    id: "poeta-tigre",
    name: "O Poeta e o Tigre",
    originalName: "The Poet and the Tiger",
    nationality: "Inglaterra / Índia",
    period: "Século XX",
    bio: "Autor misterioso da tradição poética anglo-indiana, cujos versos exploram a tensão entre a civilização e a natureza selvagem. Sua obra, redescoberta em arquivos coloniais, revela uma sensibilidade única que mistura metafísica oriental e simbolismo europeu.",
    works: ["O Poeta e o Tigre (edição bilíngue)"],
  },
  {
    id: "placeholder-1",
    name: "Em breve",
    nationality: "—",
    period: "—",
    bio: "Novas traduções serão anunciadas em breve. A Loxias Apollo está em processo de curadoria de clássicos esquecidos da literatura mundial.",
    works: ["Em preparação"],
  },
];
