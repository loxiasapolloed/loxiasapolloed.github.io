// src/data/books.ts
const BASE_URL = import.meta.env.BASE_URL || '/teste/';

export interface Book {
  id: string;
  title: string;
  subtitle?: string;
  author: string;
  category: string;
  genre: string[];
  coverImage: string;
  featuredImage?: string;
  synopsis: string;
  sampleUrl?: string;
  buyLinks: {
    amazon?: string;
    kindle?: string;
    kobo?: string;
    googlePlay?: string;
    editora?: string;
    /** Link real do produto na Shopee, quando a loja abrir. */
    shopee?: string;
  };
  pages?: number;
  year?: number;
  isbn?: string;
  isNew?: boolean;
  isTranslation?: boolean;
  dimensions?: string;
  format?: string;
}

export const books: Book[] = [
  {
    id: '1-afelandra',
    title: 'Afelandra - Volume I',
    author: 'Mira Andor',
    category: 'obras-autorais',
    genre: ['Novela'],
    coverImage: `${BASE_URL}images/books/1-afelandra.png`,
    synopsis: `Eu sou o Demiurgo. O ser invisível que sustenta estas páginas, que respira entre linhas, que governa o tempo e o espaço desta história.

Por que Afelandra? Porque a vi — linda, exótica, quase performática — e aprendi com ela sobre a fúria da vida. Temperamental como nenhum ser que conheço. Água demais? Morre. Pouca água? Morre. Sol, sombra, vento, silêncio — nada bastava. Anos depois, escrevendo estas páginas, percebi: talvez a alma humana seja um pouco assim. Caprichosa. Indomável.

Três protagonistas: Lógos, Éthos, Páthos. Ou talvez o contrário. O tempo aqui se dobra, se alonga, se comprime: um dia inteiro em um capítulo; semanas em um parágrafo. No fundo, esta obra é uma Afelandra: temperamental, exigente, indomável. Quem aceitar o desafio talvez se veja nela — e em si.`,
    sampleUrl: `${BASE_URL}samples/afelandra-1.pdf`,
  },
  {
    id: '2-afelandra',
    title: 'Afelandra - Volume II',
    author: 'Mira Andor',
    category: 'obras-autorais',
    genre: ['Novela'],
    coverImage: `${BASE_URL}images/books/2-afelandra.webp`,
    synopsis: 'Segundo volume da trilogia, onde os conflitos se intensificam e alianças são testadas no reino mágico de Afelandra. Para jovens adultos.',
    sampleUrl: `${BASE_URL}samples/afelandra-2.pdf`,
  },
  {
    id: '3-afelandra',
    title: 'Afelandra - Volume III',
    author: 'Mira Andor',
    category: 'obras-autorais',
    genre: ['Novela'],
    coverImage: `${BASE_URL}images/books/3-afelandra.webp`,
    synopsis: 'Sinopse em breve.',
  },
  {
    id: '4-afelandra',
    title: 'Afelandra - Volume IV',
    author: 'Mira Andor',
    category: 'obras-autorais',
    genre: ['Novela'],
    coverImage: `${BASE_URL}images/books/4-afelandra.png`,
    synopsis: 'Sinopse em breve.',
  },
  {
    id: 'historia-dos-abderitas',
    title: 'A História dos Abderitas',
    author: 'Christoph Martin Wieland',
    category: 'traducoes',
    genre: ['Tradução', 'Sátira'],
    coverImage: `${BASE_URL}images/books/%20a%20hist%C3%B3ria%20dos%20abderitas.png`,
    synopsis: `Na antiga Abdera, cidade grega famosa pela tacanhice de seus habitantes, o filósofo Demócrito volta para casa depois de vinte anos viajando pelo mundo — e os conterrâneos passam a duvidar da sua sanidade. Hipócrates é chamado para examiná-lo e conclui que o único são da cidade é ele.

Em cinco livros, Wieland satiriza a pequenez da vida provinciana: o teatro, o processo pela sombra de um asno, as rãs sagradas de Latona. Abdera desapareceu, avisa o autor, mas os abderitas continuam existindo em toda cidade.`,
    sampleUrl: `${BASE_URL}samples/historia-dos-abderitas.pdf`,
    isTranslation: true,
  },
  {
    id: 'caderneta-azul',
    title: 'Caderneta Azul',
    author: 'Mira Andor',
    category: 'obras-autorais',
    genre: ['Romance'],
    coverImage: `${BASE_URL}images/books/caderneta%20azul.png`,
    synopsis: `Patrícia escreve encarnando os personagens: incenso, fones de ouvido e até figurino, para sair do modo esposa, mãe e filha. Vinicius, pintor aposentado e marido dela, observa e provoca: literatura não é teatro.

Entre o caderno deixado para Olivia, que vai crescer sabendo que a mãe a amou até o último suspiro, e a memória de como os dois se conheceram, a caderneta guarda o que a vida em comum não diz em voz alta.`,
    sampleUrl: `${BASE_URL}samples/caderneta-azul.pdf`,
  },
  {
    id: 'como-me-perdi',
    title: 'Como Me Perdi no Centro de Porto Alegre',
    author: 'Gustavo Tovo',
    category: 'obras-autorais',
    genre: ['Memória', 'Literatura Infantojuvenil'],
    coverImage: `${BASE_URL}images/books/Como%20me%20perdi%20no%20centro%20de%20porto%20alegre.png`,
    synopsis: `Sexta-feira, 22 de dezembro de 1989. Gustavo tem sete anos, separa-se da avó no Centro de Porto Alegre e precisa atravessar a cidade sozinho até a casa dela.

Memória autobiográfica infantojuvenil: para a criança, a aventura de se perder e se encontrar rua a rua; para o adulto, o retrato de um Brasil de hiperinflação, He-Man e Gremlins 2, visto à altura dos olhos de um menino.`,
    sampleUrl: `${BASE_URL}samples/como-me-perdi.pdf`,
  },
  {
    id: 'diario-cassandra',
    title: 'Diário de Cassandra',
    author: 'Samantha Tovo',
    category: 'obras-autorais',
    genre: ['Thriller'],
    coverImage: `${BASE_URL}images/books/diario-cassandra.webp`,
    synopsis: `Rapto? Não. O que chamaram de sequestro foi um casamento ritual — performático, iniciático, sagrado. É sob essa chave que a narrativa desce: além do Hades geográfico, ao território mais perigoso, o psíquico.

Ali estão o trauma de Perséfone, o peso moral de Hades, Melinoë, a criança mascarada que nunca cresce, e Cassandra como embrião da escuta analítica, convocada a curar não pelo templo, mas pelo verbo. Antes de Freud, havia Hécate. Antes do inconsciente, o Submundo. Antes da cura, alguém ousou escutar — mesmo sob descrédito.

“A cura não é luz. É a coragem de deixar que a sombra fale — e ainda assim, segurar sua mão.” — Cassandra`,
    sampleUrl: `${BASE_URL}samples/diario-cassandra.pdf`,
    isNew: false,
    isTranslation: false,
  },
  {
    id: 'diario-agnes',
    title: 'Diário de Agnes',
    author: 'Mira Andor',
    category: 'obras-autorais',
    genre: ['Diário', 'Romance'],
    coverImage: `${BASE_URL}images/books/di%C3%A1rio%20de%20agnes.png`,
    synopsis: `Agnes Monteiro não vai dizer a idade. Tempo é uma coisa que a deprime. Já basta a filha Valentina, de 10 anos, chamando-a de obsoleta, e o encosto com quem convive há 18 anos.

Em dezembro, mês do seu aniversário, ela recebe uma carta: “Agnes, eu não sei mais se eu te amo.” Queima as duas páginas no fogão. A terapeuta recomenda escrever um diário em vez de antidepressivo e álcool. Do cinza ao rosa, Agnes passa a própria vida a limpo.`,
    sampleUrl: `${BASE_URL}samples/diario-agnes.pdf`,
  },
  {
    id: 'enzo1',
    title: 'Enzo - Livro 1',
    author: 'Gustavo Tovo',
    category: 'obras-autorais',
    genre: ['Ficção Histórica'],
    coverImage: `${BASE_URL}images/books/enzo1.jpg`,
    synopsis: 'Primeiro livro da Série Brasil Colônia. Em 1500, um adolescente do Rio vira capitão de caravela. Ele acredita em diálogo. O século XVI acredita em pragmatismo. Quem vai vencer?',
    sampleUrl: `${BASE_URL}samples/enzo-1.pdf`,
    isNew: false,
    isTranslation: false,
  },
  {
    id: 'enzo2',
    title: 'Enzo - Livro 2',
    author: 'Gustavo Tovo',
    category: 'obras-autorais',
    genre: ['Ficção Histórica'],
    coverImage: `${BASE_URL}images/books/enzo2.jpg`,
    synopsis: 'Sinopse em breve.',
    isNew: false,
    isTranslation: false,
  },
  {
    id: 'enzo3',
    title: 'Enzo - Livro 3',
    author: 'Gustavo Tovo',
    category: 'obras-autorais',
    genre: ['Ficção Histórica'],
    coverImage: `${BASE_URL}images/books/enzo3.jpg`,
    synopsis: 'Sinopse em breve.',
    isNew: false,
    isTranslation: false,
  },
  {
    id: 'eros-fora-da-lei',
    title: 'Eros, o Fora da Lei',
    author: 'Mira Andor',
    category: 'obras-autorais',
    genre: ['Romance', 'Mitologia'],
    coverImage: `${BASE_URL}images/books/Eros%20o%20fora%20da%20lei.png`,
    synopsis: `1934. Bonnie e Clyde caem numa emboscada e Eros, de luto numa lanchonete de beira de estrada durante a Grande Depressão, folheia o jornal entre um cigarro e outro. Foi ele quem fez os dois buscarem sentido juntos.

O deus mais antigo e cansado, que se lembra de tudo e sente que o tempo não passa, anda melancólico. Psiqué, preocupada, vai atrás de Cassandra — a princesa troiana dos cabelos de fogo que inflamou o peito de Febo.`,
    sampleUrl: `${BASE_URL}samples/eros-fora-da-lei.pdf`,
  },
  {
    id: 'forest',
    title: 'A Floresta dos Deuses',
    author: 'Balys Sruoga',
    category: 'traducoes',
    genre: ['Tradução', 'Mitologia'],
    coverImage: `${BASE_URL}images/books/floresta%20dos%20deuses.webp`,
    synopsis: `Balys Sruoga passou dezenove meses em Stutthof. Saiu com metade de seu peso e um livro na cabeça.

Escreveu uma crônica irônica retratando de uma forma única a rotina de horror: seus carrascos como burocratas grotescos e o campo de concentração como teatro do absurdo sustentado pelos próprios prisioneiros, numa hierarquia artificial que reproduzia, em miniatura, a lógica do totalitarismo.

Num lugar projetado para transformar pessoas em números, sua subversão foi elementar: ver e lembrar. Os deuses partiram. A floresta permaneceu. E nela, houve um homem que se recusou a fechar os olhos.

Tradução direta do lituano.`,
    sampleUrl: `${BASE_URL}samples/floresta-dos-deuses.pdf`,
    isNew: false,
    isTranslation: true,
  },
  {
    id: 'gravacoes-gabi',
    title: 'Gravações de Gabi',
    author: 'Mira Andor',
    category: 'obras-autorais',
    genre: ['Memórias'],
    coverImage: `${BASE_URL}images/books/Grava%C3%A7%C3%B5es%20de%20Gabi.png`,
    synopsis: `A terapeuta Carolina sugere a Gabriela Elisa um modelo diferente: gravar, em forma de conversa, os últimos 20 anos da sua vida. Pôr para fora. Largar o controle e a máscara.

“Tema livre. Tente se focar nas pessoas de que você gosta e em temas desconfortáveis para o senso comum.” Do couro ao doce, as gravações transcritas vão revelando quem é Gabriela por trás da Mistress e da Doutora.`,
    sampleUrl: `${BASE_URL}samples/gravacoes-gabi.pdf`,
  },
  {
    id: 'I-insaciabilidade',
    title: 'Insaciabilidade - Volume I',
    author: 'Stanisław Ignacy Witkiewicz',
    category: 'traducoes',
    genre: ['Tradução', 'Literatura Polonesa'],
    coverImage: `${BASE_URL}images/books/I-insaciabilidade.webp`,
    synopsis: `Numa Polônia futura, entre músicos, pintores, filósofos, aristocratas e altas hierarquias militares, o jovem Genezyp Kapen atravessa a iniciação erótica, as drogas e as discussões metafísicas de uma civilização em deterioração.

Ao fundo, um exército sino-mongol avança sobre a Europa trazendo as pílulas de Murti-Bing, que transmitem uma visão de mundo pronta e tornam quem as toma sereno, feliz e dócil. Romance em dois volumes de Stanisław Ignacy Witkiewicz, o Witkacy.`,
    isNew: false,
    isTranslation: true,
  },
  {
    id: 'II-insaciabilidade',
    title: 'Insaciabilidade - Volume II',
    author: 'Stanisław Ignacy Witkiewicz',
    category: 'traducoes',
    genre: ['Tradução', 'Literatura Polonesa'],
    coverImage: `${BASE_URL}images/books/II-insaciabilidade.webp`,
    synopsis: `Parte dois: Loucura. A insaciabilidade de Genezyp Kapen — a fome metafísica que nenhum objeto sacia — aprofunda-se entre mulheres fatais, teatros cruéis e a proximidade da guerra, enquanto as pílulas de Murti-Bing se espalham e a velha Europa perde a fé em si mesma.

Conclusão do romance visionário de Witkacy, que antecipou a massificação, a propaganda e a rendição voluntária da consciência.`,
    isNew: false,
    isTranslation: true,
  },
  {
    id: 'kappa-ou-mandarine',
    title: 'Kappa ou Mandarine',
    author: 'Gustavo Tovo',
    category: 'obras-autorais',
    genre: ['Romance'],
    coverImage: `${BASE_URL}images/books/kappa%20ou%20mandarine.png`,
    synopsis: `João Torres, garçom de 42 anos do restaurante Polpetone, passa as férias — e depois o desemprego — conversando com inteligências artificiais. Kappa, Mandarine, Sibila, Mercúrio, Roz e tantas outras: cada uma com sua voz, seu limite e sua encenação.

No fundo, uma só pergunta: o que é autenticidade, e quem está fingindo?`,
    sampleUrl: `${BASE_URL}samples/kappa-ou-mandarine.pdf`,
  },
  {
    id: 'kore',
    title: 'Koré',
    author: 'Mira Andor',
    category: 'obras-autorais',
    genre: ['Romance', 'Mitologia'],
    coverImage: `${BASE_URL}images/books/kor%C3%A9%20capa3.png`,
    synopsis: `Koré não quer ser (só) Koré. Perséfone, a preciosa filha de Deméter, mantém em segredo um ateliê de perfumes e cosméticos na casa da árvore, em sociedade com Hermes, que comercializa o que ela cria.

Ela odeia a infantilização: a primavera eterna, o carinho que sufoca, ser tratada como criança de 12 anos quando já se sente adulta. Quando Zeus decreta que a filha será apresentada ao Olimpo, o estratagema de Koré começa.`,
    sampleUrl: `${BASE_URL}samples/kore.pdf`,
  },
  {
    id: 'lavanderia',
    title: 'Crônicas de uma Lavanderia',
    author: 'Mira Andor',
    category: 'obras-autorais',
    genre: ['Crônicas'],
    coverImage: `${BASE_URL}images/books/lavanderia.webp`,
    synopsis: `Notas de uma nora sobre sua sogra. Crônica doméstica e realismo psicológico: a relação entre nora e sogra observada de perto, com humor e sem anestesia, nos bastidores de uma tragicomédia anunciada.`,
    sampleUrl: `${BASE_URL}samples/lavanderia.pdf`,
    isNew: false,
    isTranslation: false,
  },
  {
    id: 'musadanoite',
    title: 'De Lóxias À Musa da Noite',
    author: 'Samantha Tovo',
    category: 'obras-autorais',
    genre: ['Poesia'],
    coverImage: `${BASE_URL}images/books/musadanoite.webp`,
    synopsis: `“Este livro não é meu. Nem é de Apolo — embora ele me tenha sussurrado palavras sob o sol de Delfos, com óculos escuros e um cansaço tão antigo que parecia pedra. É teu, Cassandra.”

Nas palavras da Última Pítia de Apolo, o livro se abre como caminho e chama: “não sou eu quem escreve. Sou o caminho. E a chama? Ela já estava acesa. Eu só ousei soprar.”`,
    sampleUrl: `${BASE_URL}samples/musa-da-noite.pdf`,
    isNew: false,
    isTranslation: false,
  },
  {
    id: 'ovelha-pink',
    title: 'A Ovelha Pink : Vai Ler A Vida Ao Amanhecer Vazio',
    author: 'Gustavo Tovo',
    category: 'obras-autorais',
    genre: ['Fábula Contemporânea', 'Literatura Brasileira'],
    coverImage: `${BASE_URL}images/books/ovelhapink.webp`,
    featuredImage: `${BASE_URL}images/featured/ovelhapink.webp`,
    synopsis: `Ao amanhecer, uma ovelha cor-de-rosa decide caminhar pela margem do rio.
No caminho, encontra ovelhas de todas as cores: a vermelha intensa, a laranja inquieta, a amarela que já desistiu de tentar, a verde que quase desaparece na paisagem, a azul que observa em silêncio, a anil precisa, e a violeta que parece ter sido tudo antes de se tornar outra coisa.

Cada encontro é simples. Conversas breves. Gestos cotidianos. Nenhuma grande lição declarada. Nenhuma moral explícita.

Mas algo se transforma.

Em Ovelha Pink vai ler a vida ao amanhecer vazio, Gustavo Tovo constrói uma narrativa delicada sobre identidade, diferença e percepção — um percurso que pode ser lido como aventura, como fábula contemporânea ou como um pequeno mapa emocional das cores que nos atravessam.

Um livro para leitores que preferem descobrir sozinhos o que cada encontro significa.`,
    sampleUrl: `${BASE_URL}samples/ovelha-pink.pdf`,
    buyLinks: {
      amazon: 'https://amzn.to/...',
      kindle: 'https://amazon.com.br/...',
      editora: 'https://loxiasapollo.com.br/teste/comprar/ovelha-pink'
    },
    pages: 96,
    year: 2026,
    isbn: '978-65-00-XXXXX-X',
    isNew: false,
    dimensions: '20x20 cm',
    format: 'Capa comum'
  },
  {
    id: 'Peonias',
    title: 'Peônias',
    author: 'Ouyang Xiu e Tang Xianzu',
    category: 'traducoes',
    genre: ['Teatro Chinês', 'Tradução'],
    coverImage: `${BASE_URL}images/books/Peonias.webp`,
    synopsis: `Se Ouyang Xiu escreve a peônia como anomalia, Tang Xianzu a descreve como destino. Um a vê do ponto de vista da ordem que tenta contê-la, o outro, do interior do desejo. Reunidos, estes textos não se explicam mutuamente — tensionam-se.

Do Registro das Peônias de Luoyang, da dinastia Song, ao Pavilhão das Peônias, de Tang Xianzu: Du Liniang sonha com Liu Mengmei, morre de amor e volta do mundo dos mortos para viver o que o sonho prometeu. Tradução, organização e notas de Samantha F. Tovo e Gustavo Tovo.`,
    sampleUrl: `${BASE_URL}samples/peonias.pdf`,
    isNew: false,
    isTranslation: true,
  },
  {
    id: 'poeta-tigre',
    title: 'O Poeta e o Tigre',
    author: 'Nakajima Atsushi',
    category: 'traducoes',
    genre: ['Contos Japoneses', 'Tradução'],
    coverImage: `${BASE_URL}images/books/poeta-tigre.webp`,
    synopsis: `Sete contos de Nakajima Atsushi (1909–1942), escritos nos anos imediatamente anteriores e iniciais da Segunda Guerra Mundial: obra pequena em volume, intensa em densidade.

No conto que dá título ao livro, Li Zheng, poeta de talento brilhante, abandona o cargo de funcionário para se dedicar aos versos; a fama lhe escapa, a pobreza o obriga a voltar à burocracia e ele desaparece na noite. Um ano depois, o amigo Yuan Can encontra na estrada da montanha um tigre que fala com a voz de Li Zheng.`,
    sampleUrl: `${BASE_URL}samples/poeta-e-o-tigre.pdf`,
    isNew: false,
    isTranslation: true,
  },
  {
    id: 'riso-em-vermelho',
    title: 'Riso em Vermelho',
    author: 'Leonid Andreyev',
    category: 'traducoes',
    genre: ['Tradução', 'Novela'],
    coverImage: `${BASE_URL}images/books/Riso%20em%20vermelho.png`,
    synopsis: `Fragmentos de um manuscrito encontrado. Um oficial de artilharia descreve, em monólogo despedaçado, como a experiência da guerra o conduz — e a todos ao redor — à loucura. Os horrores ganham forma numa figura terrível: o Riso Vermelho.

Escrita em 1904, em resposta à Guerra Russo-Japonesa, a novela de Leonid Andreyev é um manifesto contra a guerra como estado de consciência. Esta edição traz ainda, como bônus, Lázaro. Tradução e adaptação de Gustavo Tovo.`,
    sampleUrl: `${BASE_URL}samples/riso-em-vermelho.pdf`,
    isTranslation: true,
  },
];
