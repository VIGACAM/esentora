import curriculoImg from "@/assets/solution-curriculo.jpg";
import portfolioImg from "@/assets/solution-portfolio.jpg";
import siteImg from "@/assets/solution-site.jpg";
import biografiaImg from "@/assets/solution-biografia.jpg";

export const NAV_ITEMS = [
  { id: "inicio", label: "Início" },
  { id: "a-esentora", label: "A ESENTORA" },
  { id: "solucoes", label: "Soluções" },
  { id: "beneficios", label: "Benefícios" },
  { id: "planos", label: "Planos" },
] as const;

export const CONTACT_EMAIL = "contato@esentora.com.br";

export type Solution = {
  id: "curriculos" | "portfolios" | "sites" | "biografias";
  title: string;
  short: string;
  description: string;
  benefits: string[];
  image: string;
  imageAlt: string;
  demo: { name: string; role: string; detail: string };
};

/** Example people are fictitious and used only to illustrate each product. */
export const SOLUTIONS: Solution[] = [
  {
    id: "curriculos",
    title: "Currículos profissionais",
    short: "Sua trajetória organizada com clareza, pronta para ser compartilhada.",
    description:
      "Monte um currículo elegante a partir das suas informações, com estrutura clara, leitura fácil e versões adaptáveis para cada oportunidade.",
    benefits: [
      "Modelos sóbrios e legíveis para qualquer área",
      "Atualização rápida, sem recomeçar do zero",
      "Exportação e link para compartilhar",
    ],
    image: curriculoImg,
    imageAlt: "Advogada revisando documentos em sua mesa de trabalho",
    demo: { name: "Helena Duarte", role: "Advogada · Direito de Família", detail: "22 anos de atuação" },
  },
  {
    id: "portfolios",
    title: "Portfólios",
    short: "Projetos e entregas apresentados com contexto e resultado.",
    description:
      "Mostre o que você já realizou. Organize projetos com imagens, descrição, papel desempenhado e aprendizados, em uma vitrine que valoriza o seu trabalho.",
    benefits: [
      "Projetos com imagens, contexto e seu papel",
      "Agrupamento por área, cliente ou período",
      "Visual consistente em qualquer tela",
    ],
    image: portfolioImg,
    imageAlt: "Engenheiro civil com um tablet em frente a uma obra",
    demo: { name: "Rafael Tanaka", role: "Engenheiro Civil", detail: "12 projetos em destaque" },
  },
  {
    id: "sites",
    title: "Sites profissionais",
    short: "Um endereço próprio para reunir tudo o que representa você.",
    description:
      "Tenha uma página pessoal com o seu nome, reunindo apresentação, experiências, conteúdos e formas de contato em um só endereço.",
    benefits: [
      "Página pessoal com seu nome em destaque",
      "Seções que você escolhe e reorganiza",
      "Pensado para celular e computador",
    ],
    image: siteImg,
    imageAlt: "Professora sorrindo em uma sala de aula iluminada",
    demo: { name: "Clara Menezes", role: "Professora de Ciências", detail: "claramenezes.esentora" },
  },
  {
    id: "biografias",
    title: "Biografias",
    short: "A sua história contada com voz própria e tom profissional.",
    description:
      "Transforme fatos soltos em uma narrativa. Crie biografias curtas e longas para eventos, palestras, publicações e apresentações institucionais.",
    benefits: [
      "Versões curta, média e completa",
      "Tom ajustável: formal, próximo ou editorial",
      "Pronta para eventos, imprensa e redes",
    ],
    image: biografiaImg,
    imageAlt: "Empreendedor escrevendo em um caderno em um café",
    demo: { name: "André Valente", role: "Empreendedor e consultor", detail: "Biografia editorial" },
  },
];

export type Plan = {
  id: string;
  name: string;
  price: string;
  period: string;
  tagline: string;
  highlights: string[];
  features: string[];
  conditions: string[];
  featured?: boolean;
};

/** DEMONSTRATIVE plans — values and features are placeholders to be replaced. */
export const PLANS: Plan[] = [
  {
    id: "essencial",
    name: "Essencial",
    price: "R$ 0",
    period: "para sempre",
    tagline: "Para dar o primeiro passo na sua presença profissional.",
    highlights: ["1 currículo profissional", "Biografia curta", "Link para compartilhar"],
    features: [
      "1 currículo com modelo padrão",
      "Biografia curta",
      "Link público ESENTORA",
      "Atualizações ilimitadas",
    ],
    conditions: ["Sem cartão de crédito", "Cancele ou exclua seus dados quando quiser"],
  },
  {
    id: "profissional",
    name: "Profissional",
    price: "R$ 29",
    period: "por mês",
    tagline: "Para quem quer apresentar a trajetória completa.",
    highlights: ["Currículos e portfólio", "Biografias em 3 versões", "Personalização visual"],
    features: [
      "Currículos ilimitados com todos os modelos",
      "Portfólio com até 20 projetos",
      "Biografias curta, média e completa",
      "Cores e tipografia personalizáveis",
      "Exportação em PDF",
    ],
    conditions: ["Cobrança mensal", "Troque de plano a qualquer momento"],
    featured: true,
  },
  {
    id: "completo",
    name: "Completo",
    price: "R$ 59",
    period: "por mês",
    tagline: "Para ter um endereço próprio e todos os recursos.",
    highlights: ["Site profissional", "Portfólio ilimitado", "Suporte prioritário"],
    features: [
      "Tudo do plano Profissional",
      "Site profissional com endereço próprio",
      "Portfólio ilimitado",
      "Domínio personalizado",
      "Suporte prioritário",
    ],
    conditions: ["Cobrança mensal", "Troque de plano a qualquer momento"],
  },
];

export const FAQ = [
  {
    q: "O que é a ESENTORA?",
    a: "Uma plataforma para organizar e apresentar sua trajetória profissional: currículos, portfólios, sites e biografias em um só lugar.",
  },
  {
    q: "A ESENTORA é para qual profissão?",
    a: "Para todas. Médicos, advogados, professores, engenheiros, estudantes, empreendedores — qualquer pessoa que queira apresentar sua história com clareza.",
  },
  {
    q: "Posso personalizar a aparência?",
    a: "Sim. Você escolhe modelos, cores, ordem das seções e o que deseja mostrar em cada produto.",
  },
  {
    q: "Como funcionam os planos?",
    a: "Há uma opção gratuita para começar e planos pagos com mais recursos. Você pode trocar ou cancelar quando quiser.",
  },
  {
    q: "Quem pode ver minhas informações?",
    a: "Só o que você decidir publicar. Cada item pode ser público, compartilhado por link ou mantido privado.",
  },
  {
    q: "Como compartilho minha presença?",
    a: "Com um link próprio, exportação em PDF ou, nos planos com site, pelo seu endereço personalizado.",
  },
  {
    q: "Consigo atualizar ou excluir meus dados depois?",
    a: "Sim. Você edita tudo quando quiser e pode excluir sua conta e seus dados a qualquer momento.",
  },
];
