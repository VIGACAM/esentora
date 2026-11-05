import { EDITORIAL } from "./editorial";
export const NAV_ITEMS = [
  { id: "inicio", label: "Início" },
  { id: "a-esentora", label: "A ESENTORA" },
  { id: "solucoes", label: "Soluções" },
  { id: "como-funciona", label: "Como funciona" },
  { id: "contato", label: "Contato" },
] as const;

/**
 * Official contact e-mail. `null` until the real address is confirmed —
 * no fictitious address may ever be shown as official.
 */
export const CONTACT_EMAIL: string | null = null;

/** Live contact settings — start from the confirmed default and are overridden by the admin area. */
export const CONTACT = { email: CONTACT_EMAIL as string | null, whatsapp: null as string | null };

/** mailto link for the official channel, or null while it is not configured. */
export function contactHref(subject?: string, email: string | null = CONTACT.email): string | null {
  if (!email) return null;
  return `mailto:${email}${subject ? `?subject=${encodeURIComponent(subject)}` : ""}`;
}

export type ProductId = "vita" | "perfil" | "portfolio" | "identidade" | "signature" | "business";

export type Product = {
  id: ProductId;
  name: string;
  /** Numeric price — identical in BRL and EUR (nominal parity). */
  price: number;
  fromPrice?: boolean;
  short: string;
  positioning: string;
  phrase: string;
  forWhom: string;
  result: string;
  deliverables: string[];
  notes: string[];
  care: "none" | "optional" | "included";
  kind: "documental" | "personalizada";
  cta: string;
  featured?: boolean;
};

export const PRODUCTS: Product[] = [
  {
    id: "vita",
    name: "Vita",
    price: 14.9,
    short: "Seu currículo profissional",
    positioning: "O primeiro passo para apresentar sua trajetória profissional com clareza.",
    phrase: "Um currículo profissional, organizado para apresentar o melhor da sua experiência.",
    forWhom: "Para quem precisa de um currículo claro, atual e bem estruturado.",
    result: "Um documento em PDF, legível e pronto para enviar.",
    deliverables: [
      "Organização dos dados pessoais e profissionais",
      "Apresentação profissional",
      "Formação acadêmica",
      "Experiências",
      "Competências e especialidades",
      "Contatos",
      "Arquivo final em PDF",
    ],
    notes: [
      "Estruturado segundo boas práticas de apresentação e legibilidade, com atenção à leitura por sistemas ATS quando aplicável.",
      "Não inclui biografia personalizada aprofundada, página pública individual ou portfólio.",
      "Um bom currículo organiza sua experiência; ele não garante contratação ou aprovação em processos seletivos.",
    ],
    care: "none",
    kind: "documental",
    cta: "Criar meu currículo",
  },
  {
    id: "perfil",
    name: "Perfil",
    price: 149,
    short: "Sua presença individual",
    positioning:
      "Uma presença profissional individual, acessível por um endereço digital próprio dentro da plataforma.",
    phrase: "Tenha um espaço próprio para apresentar quem você é e o que construiu.",
    forWhom: "Para quem quer ir além do documento e ter uma página de apresentação.",
    result: "Uma página pública com seu nome, fácil de compartilhar.",
    deliverables: [
      "Página pública individual",
      "Endereço personalizado dentro da ESENTORA",
      "Fotografia e apresentação",
      "Biografia breve",
      "Experiências, formação e competências",
      "Especialidades",
      "Contatos e links para redes sociais",
      "QR Code para compartilhamento",
    ],
    notes: [
      "Não é apenas um currículo digital: é uma página de apresentação profissional.",
      "Não é um site institucional completo nem um portfólio avançado.",
    ],
    care: "optional",
    kind: "documental",
    cta: "Construir meu Perfil",
  },
  {
    id: "portfolio",
    name: "Portfólio",
    price: 249,
    short: "Mostre seus projetos",
    positioning:
      "Uma apresentação digital voltada a demonstrar trabalhos, projetos e experiências.",
    phrase: "Não apenas conte o que você faz. Mostre aquilo que já construiu.",
    forWhom: "Para profissionais de qualquer área que querem mostrar o que realizaram.",
    result: "Uma galeria organizada, com cada projeto em contexto.",
    deliverables: [
      "Página individual com apresentação",
      "Biografia breve",
      "Galeria de projetos com imagens, vídeos e links",
      "Descrição contextualizada de cada trabalho",
      "Competências relacionadas",
      "Experiências selecionadas",
      "Contatos e redes sociais",
      "QR Code para compartilhamento",
    ],
    notes: [
      "Aqui, os trabalhos e projetos ocupam a posição central — essa é a diferença em relação ao Perfil.",
      "Serve para obras, pesquisas, casos, eventos, aulas, consultorias e qualquer entrega profissional.",
    ],
    care: "optional",
    kind: "documental",
    cta: "Apresentar meus projetos",
  },
  {
    id: "identidade",
    name: "Identidade",
    price: 499,
    short: "Sua trajetória completa",
    positioning: "Uma construção completa e personalizada da presença pessoal e profissional.",
    phrase: "Sua trajetória inteira, organizada em uma apresentação que representa quem você é.",
    forWhom: "Para quem quer ajuda para organizar e contextualizar a própria história.",
    result: "Biografia, currículo, projetos e presença digital integrados.",
    deliverables: [
      "Entrevista de compreensão da trajetória",
      "Organização das informações",
      "Biografia profissional",
      "Contextualização de experiências e conquistas",
      "Especialidades",
      "Apresentação visual personalizada",
      "Página individual completa",
      "Portfólio",
      "Currículo em PDF",
      "QR Code para compartilhamento",
    ],
    notes: [
      "A ESENTORA participa ativamente da construção, ajudando a organizar e contextualizar a sua história.",
      "Diferencia-se das soluções anteriores pelo nível de participação, curadoria, personalização e integração.",
    ],
    care: "optional",
    kind: "personalizada",
    cta: "Construir minha Identidade",
    featured: true,
  },
  {
    id: "signature",
    name: "Signature",
    price: 949,
    short: "Uma experiência exclusiva",
    positioning:
      "A experiência premium de posicionamento e construção de uma presença digital exclusiva.",
    phrase: "Uma presença exclusiva, construída para expressar a profundidade da sua trajetória.",
    forWhom: "Para quem deseja uma presença autoral, com direção editorial e visual própria.",
    result: "Um site pessoal exclusivo, com composição e navegação próprias.",
    deliverables: [
      "Entrevista aprofundada",
      "Narrativa profissional e pessoal",
      "Posicionamento",
      "Biografia institucional e pessoal",
      "Curadoria de experiências e conquistas",
      "Portfólio detalhado",
      "Identidade visual exclusiva",
      "Site pessoal personalizado",
      "Currículo",
      "Orientação de apresentação",
    ],
    notes: [
      "Não é um modelo mais elaborado: é um trabalho de construção personalizada, com maior profundidade editorial, estratégica e visual.",
      "Domínio próprio, registro e renovação são contratados à parte, com custos específicos.",
    ],
    care: "optional",
    kind: "personalizada",
    cta: "Conhecer o Signature",
  },
  {
    id: "business",
    name: "Business",
    price: 1799,
    fromPrice: true,
    short: "Sua empresa em destaque",
    positioning: "Construção de presença institucional para empresas e negócios.",
    phrase:
      "Sua empresa também tem uma história. Apresente sua marca, sua equipe e o valor do que vocês fazem.",
    forWhom: "Para empresas, escritórios, clínicas, estúdios e negócios de qualquer porte.",
    result: "Um site institucional que conta a história do negócio.",
    deliverables: [
      "Site institucional",
      "História da empresa e posicionamento",
      "Serviços e especialidades",
      "Apresentação da equipe",
      "Projetos",
      "Formulários de contato e integração com WhatsApp",
      "Experiência responsiva",
      "Três primeiros meses de ESENTORA Care",
    ],
    notes: [
      "Integrações específicas, funcionalidades avançadas, domínios e demandas adicionais podem exigir orçamento complementar.",
    ],
    care: "included",
    kind: "personalizada",
    cta: "Construir a presença da minha empresa",
  },
];

export const CARE = {
  name: "Care",
  price: 25,
  short: "Acompanhamento mensal",
  positioning:
    "Acompanhamento opcional para manter sua presença digital atualizada depois da entrega.",
  forWhom:
    "Para quem já tem Perfil, Portfólio, Identidade ou Signature e quer contar com suporte contínuo.",
  result: "Sua presença em dia, com suporte e pequenos ajustes dentro dos limites contratados.",
  cta: "Quero o ESENTORA Care",
  phrase: "Sua presença continua evoluindo. Conte com acompanhamento para mantê-la atualizada.",
  includes: [
    "Suporte técnico básico",
    "Pequenas atualizações de conteúdo, dentro de limites definidos",
    "Correções pontuais",
    "Acompanhamento preventivo conforme a infraestrutura contratada",
  ],
  excludes:
    "Não inclui alterações ilimitadas, novas funcionalidades, reformulações completas ou serviços de terceiros sem contratação específica.",
  availability:
    "Opcional para Perfil, Portfólio, Identidade e Signature. O Business já inclui os três primeiros meses.",
};

export const STEPS = [
  {
    id: "descobrir",
    title: "Descobrir",
    text: "Conhecemos sua história, formação, experiências, projetos, interesses e objetivos.",
  },
  {
    id: "organizar",
    title: "Organizar",
    text: "Selecionamos, estruturamos e damos contexto às informações.",
  },
  {
    id: "construir",
    title: "Construir",
    text: "Tudo vira currículo, perfil, portfólio, identidade ou site.",
  },
  {
    id: "apresentar",
    title: "Apresentar",
    text: "Página, PDF, material de apresentação e um endereço para compartilhar.",
  },
] as const;

/** How each kind of product is produced — shown in the product window. */
export const PROCESS_BY_KIND = {
  documental: [
    "Você envia suas informações",
    "Organizamos e construímos",
    "Você revisa e aprova",
    "Entrega final",
  ],
  personalizada: [
    "Entrevista sobre sua trajetória",
    "Construção conjunta com a ESENTORA",
    "Você revisa e aprova",
    "Entrega final",
  ],
} as const;

/**
 * The founder — ONLY confirmed facts. Name, photo, companies, dates and results
 * are not known yet and must appear as editable placeholders.
 */
export const FOUNDER = {
  name: null as string | null,
  namePlaceholder: "Nome do fundador",
  education: "Análise e Desenvolvimento de Sistemas",
  headline: "Suporte técnico · Análise de processos · Melhoria contínua",
  summary:
    "Formação em Análise e Desenvolvimento de Sistemas e trajetória em rotinas administrativas e operacionais, suporte técnico e análise de processos, com foco em resolução de problemas e melhoria contínua.",
  journey: [
    { title: "Análise e Desenvolvimento de Sistemas", kind: "Formação" },
    { title: "Rotinas administrativas e operacionais", kind: "Experiência" },
    { title: "Suporte técnico e relacionamento com pessoas", kind: "Experiência" },
    { title: "Análise de processos e melhoria contínua", kind: "Competência" },
  ],
  skills: [
    "Suporte técnico",
    "Análise de processos",
    "Resolução de problemas",
    "Melhoria contínua",
    "Rotinas administrativas",
    "Atendimento a pessoas",
  ],
  interests: ["Tecnologia", "Dados", "Relacionamento com pessoas"],
  emailPlaceholder: "e-mail do fundador",
  email: null as string | null,
  /** Image URL or data URL set in the admin area. */
  photo: null as string | null,
  /** Narrative built only from the confirmed facts above. */
  story: [
    {
      t: "Origem",
      p: "Entre rotinas administrativas, operação e suporte técnico, ficou claro que muita gente tem uma trajetória valiosa — e pouca forma de mostrá-la com clareza.",
    },
    {
      t: "Motivação",
      p: "A formação em sistemas e o hábito de analisar processos viraram um jeito de trabalhar: entender, organizar e transformar informação solta em algo que faz sentido.",
    },
    {
      t: "Visão",
      p: "Que qualquer pessoa, de qualquer área, possa apresentar quem é e o que construiu com a mesma organização e cuidado.",
    },
  ],
};

export type FounderProjectKind =
  | "Sistema de gestão"
  | "Produto digital"
  | "Projeto autoral"
  | "Conteúdo"
  | "Iniciativa"
  | "Iniciativa comunitária";

/**
 * Projects by the founder — only name and proposal are confirmed.
 * Status, dates, users and results are NOT known and must not be stated.
 */
export const FOUNDER_PROJECTS: {
  name: string;
  kind: FounderProjectKind;
  proposal: string;
  motif: "paint" | "route" | "book" | "leaf" | "ticket" | "nest";
}[] = [
  {
    name: "TEN COLORS",
    kind: "Sistema de gestão",
    proposal: "Gestão e relacionamento para uma loja de tintas.",
    motif: "paint",
  },
  {
    name: "NETIVUP",
    kind: "Produto digital",
    proposal: "Organização e gestão para quem trabalha com aplicativos de mobilidade e entregas.",
    motif: "route",
  },
  {
    name: "JORNADA PELAS ESCRITURAS",
    kind: "Projeto autoral",
    proposal: "Acompanhamento e desenvolvimento de estudos bíblicos.",
    motif: "book",
  },
  {
    name: "SHIRLEI YOTT",
    kind: "Conteúdo",
    proposal: "Projeto de conteúdo devocional.",
    motif: "leaf",
  },
  {
    name: "RIFA DO ANESIO",
    kind: "Iniciativa",
    proposal: "Organização e apresentação de uma iniciativa de sorteio.",
    motif: "ticket",
  },
  {
    name: "NINHO — CUIDADO EM COMUNIDADE",
    kind: "Iniciativa comunitária",
    proposal: "Uma iniciativa de cuidado em comunidade.",
    motif: "nest",
  },
];

export const FAQ = [
  {
    q: "O que é a ESENTORA?",
    a: "Uma marca dedicada a organizar e apresentar trajetórias pessoais e profissionais — por meio de currículos, páginas de perfil, portfólios, biografias e sites — para que sua história possa ser conhecida e compartilhada.",
  },
  {
    q: "Qual a diferença entre Perfil, Portfólio, Identidade e Signature?",
    a: "O Perfil é uma página pessoal de apresentação. O Portfólio coloca seus trabalhos e projetos no centro. A Identidade é uma construção completa, com entrevista e curadoria da ESENTORA. O Signature é a experiência mais profunda: narrativa, identidade visual e um site pessoal exclusivo.",
  },
  {
    q: "Os preços são mensalidades?",
    a: "Não. Vita, Perfil, Portfólio, Identidade, Signature e Business são contratações por projeto ou entrega. Apenas o ESENTORA Care tem cobrança mensal.",
  },
  {
    q: "Por que o valor é igual em reais e em euros?",
    a: "Adotamos paridade nominal entre Brasil e Espanha: o número é o mesmo e muda apenas a moeda. Não há conversão por câmbio.",
  },
  {
    q: "Como funciona a contratação?",
    a: "Você escolhe a solução, envia suas informações e acompanha a construção até aprovar o conteúdo final. A contratação online está sendo preparada e o canal oficial de atendimento será publicado nesta página.",
  },
  {
    q: "Posso personalizar a apresentação?",
    a: "Sim. O nível de personalização cresce a cada solução — da organização clara do Vita à direção editorial e visual exclusiva do Signature.",
  },
  {
    q: "O que é a página pública?",
    a: "É um endereço próprio dentro da ESENTORA, disponível no Perfil e no Portfólio, onde as pessoas conhecem sua trajetória. Ela acompanha um QR Code para facilitar o compartilhamento.",
  },
  {
    q: "O domínio próprio está incluído?",
    a: "Registro e renovação de domínio próprio são contratados à parte, com custos específicos, inclusive no Signature e no Business.",
  },
  {
    q: "O que é o ESENTORA Care?",
    a: "Um acompanhamento mensal opcional para manter sua presença atualizada, com suporte técnico básico e pequenas atualizações dentro de limites definidos. Não é oferecido para o Vita, e o Business já inclui os três primeiros meses.",
  },
  {
    q: "A ESENTORA verifica diplomas e certificados?",
    a: "Não. Trabalhamos com as informações fornecidas e aprovadas por você. Fazemos organização e curadoria editorial, não verificação oficial de credenciais.",
  },
];

/* ------------------------------------------------------------------ editable content */

/** Everything the admin area can edit. Values saved there override these defaults. */
export function editableContent() {
  return {
    editorial: EDITORIAL,
    contato: CONTACT,
    fundador: FOUNDER,
    projetosDoFundador: FOUNDER_PROJECTS,
    produtos: PRODUCTS,
    care: CARE,
    etapas: STEPS as unknown as { id: string; title: string; text: string }[],
    processo: PROCESS_BY_KIND as unknown as Record<string, string[]>,
    faq: FAQ,
    menu: NAV_ITEMS as unknown as { id: string; label: string }[],
  };
}
export type EditableContent = ReturnType<typeof editableContent>;

let DEFAULTS: string | null = null;
export const defaultContent = (): EditableContent => {
  DEFAULTS ??= JSON.stringify(editableContent());
  return JSON.parse(DEFAULTS);
};

function assignInto(target: unknown, value: unknown) {
  if (Array.isArray(target) && Array.isArray(value)) {
    target.splice(0, target.length, ...value);
  } else if (target && typeof target === "object" && value && typeof value === "object") {
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      const t = (target as Record<string, unknown>)[k];
      if (t && typeof t === "object" && v && typeof v === "object") assignInto(t, v);
      else (target as Record<string, unknown>)[k] = v;
    }
  }
}

/** Resets to defaults, then applies saved overrides in place (all readers see the same values). */
export function applyContent(overrides: Partial<EditableContent> | null | undefined) {
  const live = editableContent();
  const base = defaultContent();
  for (const key of Object.keys(base) as (keyof EditableContent)[]) {
    assignInto(live[key], base[key]);
    if (overrides && overrides[key] !== undefined) assignInto(live[key], overrides[key]);
  }
}

/** Defaults with saved overrides merged in (a fresh copy, used by the admin editor). */
export function mergeContent(
  overrides: Partial<EditableContent> | null | undefined,
): EditableContent {
  const base = defaultContent();
  if (overrides)
    for (const key of Object.keys(base) as (keyof EditableContent)[]) {
      if (overrides[key] !== undefined) assignInto(base[key], overrides[key]);
    }
  return base;
}
