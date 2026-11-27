export interface HeroPoint {
  label: string;
  text: string;
}

export interface PersonalInfo {
  name: string;
  title: string;
  location: string;
  email: string;
  phone: string;
  github: string;
  linkedin: string;
  summary: string;
  heroIntro: string;
  heroPoints: HeroPoint[];
}

export interface SkillCategory {
  category: string;
  items: string[];
}

export interface Experience {
  company: string;
  role: string;
  period: string;
  location: string;
  bullets: string[];
}

export interface Education {
  institution: string;
  degree: string;
  period: string;
  note?: string;
}

export interface ProjectDetail {
  label: string;
  value: string;
}

export interface Project {
  name: string;
  slug: string;
  summary: string;
  problem: string;
  approach: string;
  stack: string[];
  details: ProjectDetail[];
  language: string;
  status: string;
  highlight?: boolean;
}

export interface Language {
  name: string;
  level: string;
}

export const personal: PersonalInfo = {
  name: "Álvaro Andrade",
  title: "Engenharia de Computação · Desenvolvimento Full-Stack",
  location: "Petrópolis, RJ",
  email: "",
  phone: "(24) 99917-1876",
  github: "",
  linkedin: "",
  summary:
    "Estudante de Engenharia da Computação com atuação em desenvolvimento full-stack (Next.js, React, TypeScript, PostgreSQL) e suporte técnico corporativo. Projetei e implementei três sistemas web em produção para a Solidum Construtora: uma plataforma de notas fiscais com extração automatizada via IA, um portal interno corporativo e um sistema de pesquisa de satisfação com dashboards analíticos, todos com banco de dados relacional, autenticação, controle de acesso, deploy contínuo e uso pensado também para o celular.",
  heroIntro:
    "Estudante de Engenharia da Computação focado no desenvolvimento de software full-stack e arquitetura de sistemas corporativos.",
  heroPoints: [
    {
      label: "Sistemas em Produção",
      text: "Desenvolvedor de plataformas web escaláveis com autenticação, permissões granulares e deploy contínuo.",
    },
    {
      label: "Pipelines & IA",
      text: "Experiência na criação de módulos com extração automatizada de dados via IA e dashboards analíticos.",
    },
    {
      label: "Web no Celular",
      text: "Aplicações instaláveis (PWA) com leitura pela câmera, notificações push e funcionamento com internet instável.",
    },
  ],
};

export const skills: SkillCategory[] = [
  {
    category: "Languages",
    items: ["TypeScript", "JavaScript", "Python", "SQL"],
  },
  {
    category: "Frontend",
    items: ["Next.js", "React", "Tailwind CSS"],
  },
  {
    category: "Backend & DB",
    items: ["Node.js", "PostgreSQL", "Supabase", "Neon", "Drizzle ORM", "REST APIs"],
  },
  {
    category: "IA, Mobile & Testes",
    items: ["Gemini API", "OpenAI API", "PWA", "Web Push", "Vitest", "Playwright"],
  },
  {
    category: "Tools & Infra",
    items: [
      "Git",
      "Vercel",
      "GitHub Actions",
      "Figma",
      "Active Directory",
      "Office 365",
      "Diagnóstico de hardware",
      "Excel avançado",
    ],
  },
];

export const experience: Experience[] = [
  {
    company: "Solidum Construtora",
    role: "Auxiliar de TI II",
    period: "2026 — atual",
    location: "Petrópolis, RJ",
    bullets: [
      "Suporte técnico de infraestrutura (hardware, redes, Active Directory, Office 365) para as unidades administrativas e obras da empresa.",
      "Projetei e desenvolvi três sistemas web internos do zero, descritos na seção de projetos, cobrindo levantamento de requisitos, design de interface, banco de dados, backend, frontend, testes e operação em produção.",
      "Automatizei rotinas administrativas antes feitas manualmente em planilha, com scripts Python e VBA para geração de relatórios e padronização de dados.",
      "Documentação técnica de processos internos e administração de permissões de acesso em SharePoint e Supabase.",
    ],
  },
  {
    company: "Helga's Brot",
    role: "Assistente Administrativo",
    period: "2023 — 2026",
    location: "Petrópolis, RJ",
    bullets: [
      "Controle financeiro (contas a pagar/receber) e organização de documentos administrativos e operacionais.",
      "Estruturação de planilhas de gestão em Excel, reduzindo o tempo de fechamento de relatórios recorrentes.",
      "Atendimento a fornecedores e suporte técnico interno de primeiro nível (hardware e periféricos).",
    ],
  },
];

export const education: Education[] = [
  {
    institution: "Universidade Católica de Petrópolis",
    degree: "Bacharelado em Engenharia da Computação",
    period: "em andamento — 5º período",
  },
];

export const projects: Project[] = [
  {
    name: "Solidum NF — Gestão de Notas Fiscais",
    slug: "solidum-nf",
    language: "TypeScript",
    status: "PRODUCTION_READY",
    summary:
      "Plataforma web e mobile para centralizar o recebimento, a extração de dados e a aprovação de notas fiscais entre as obras e o escritório de uma construtora.",
    problem:
      "Lançamento manual de notas fiscais por obra, com risco de erro de digitação e de duplicidade, e pouca rastreabilidade sobre quem processou cada documento.",
    approach:
      "Extração no servidor: XML é lido diretamente; PDFs e fotos passam por um modelo de IA, com um segundo provedor de reserva em caso de falha. Sobre a leitura rodam validações determinísticas, como dígitos verificadores e decodificação de QR code e código de barras, para deixar o campo em revisão em vez de salvar um valor incorreto.",
    stack: ["Next.js", "TypeScript", "Supabase", "PostgreSQL", "Gemini API", "OpenAI API", "Vitest"],
    details: [
      { label: "Permissões", value: "Controle de acesso por perfil e por obra, aplicado no banco com Row Level Security" },
      { label: "Revisão", value: "Documento ao lado dos campos, valores destacados no texto do PDF, atalhos de teclado e alerta de possível duplicata" },
      { label: "Celular", value: "App instalável (PWA) com leitor pela câmera, fila para uso sem internet, aprovação por gesto e notificações push" },
      { label: "Produtividade", value: "Busca por frase sem custo de IA, aprovação em lote com desfazer e relatórios em PDF e Excel" },
      { label: "Confiabilidade", value: "Testes automatizados sobre as regras de negócio, monitoramento de erros e backup diário criptografado" },
    ],
    highlight: true,
  },
  {
    name: "Portal Solidum — Intranet Corporativa",
    slug: "solidum-hub",
    language: "TypeScript",
    status: "PRODUCTION_READY",
    summary:
      "Portal interno que reúne chamados de TI, colaboradores, documentos, manuais, equipamentos, veículos, comunicados e acesso aos demais sistemas em um único ponto de entrada.",
    problem:
      "Informação institucional e solicitações internas sem um lugar único de acesso e acompanhamento.",
    approach:
      "Aplicação própria, com banco e autenticação separados dos demais sistemas e áreas de administração por papel. Os indicadores vêm de dados reais do banco e a interface segue o mesmo padrão no computador e no celular.",
    stack: ["Next.js", "TypeScript", "Neon (Postgres)", "Drizzle ORM", "Tailwind CSS", "Playwright"],
    details: [
      { label: "Chamados", value: "Modelos prontos, marcação sobre foto, linha do tempo e abertura sem internet com envio posterior" },
      { label: "Patrimônio", value: "Controle de equipamentos e veículos com manutenção preventiva, avisos, QR code e exportação" },
      { label: "Busca", value: "Paleta de comandos e busca que entende frases simples" },
      { label: "Celular", value: "App instalável (PWA) com notificações push e recebimento de arquivos compartilhados" },
      { label: "Continuidade", value: "Backup diário criptografado e testes de interface com Playwright" },
    ],
    highlight: true,
  },
  {
    name: "Solidum Satisfação — Pesquisa de Clientes",
    slug: "solidum-satisfacao",
    language: "TypeScript",
    status: "PRODUCTION_READY",
    summary:
      "Sistema de pesquisa de satisfação com questionário configurável e dashboard analítico para a diretoria.",
    problem:
      "Pesquisas feitas por formulário avulso dificultam consolidar histórico, segmentar respostas e comparar resultados ao longo do tempo.",
    approach:
      "Banco de dados modelado para que o questionário seja dado, não código: perguntas e escalas ficam em tabela, então mudar o formulário não exige deploy. Quem responde acessa por link próprio, sem login. Insights e resumo executivo são gerados por regras estatísticas em vez de IA, para o sistema não ter custo de API recorrente.",
    stack: ["Next.js", "TypeScript", "Supabase", "PostgreSQL", "Tailwind CSS", "Recharts"],
    details: [
      { label: "Dashboard", value: "Indicadores executivos, séries temporais de satisfação e NPS e mapa de calor por seção" },
      { label: "Comentários", value: "Classificação de sentimento e tema por palavra-chave em português, sem chamada externa" },
      { label: "Relatórios", value: "Respostas individuais e consolidado em PDF" },
      { label: "Automação", value: "Convites, lembretes e alertas de baixa satisfação por e-mail em agendamento" },
    ],
    highlight: false,
  },
  {
    name: "SOS Petrópolis — Chuva e Ocorrências",
    slug: "sos-petropolis",
    language: "TypeScript",
    status: "IN_PROGRESS",
    summary:
      "Projeto de extensão da UCP: mapa comunitário que cruza dados de pluviômetros, previsão do tempo e ocorrências reportadas pela população de Petrópolis.",
    problem:
      "Em chuvas fortes, medições, previsão e relatos da população ficam espalhados em fontes diferentes.",
    approach:
      "Dados públicos do CEMADEN e do Open-Meteo alimentam um índice indicativo de risco em cinco níveis, que não substitui a Defesa Civil. Toda a solução foi pensada para usar apenas serviços gratuitos.",
    stack: ["Next.js", "TypeScript", "MapLibre", "Supabase", "Vitest"],
    details: [
      { label: "Mapa", value: "Estações de chuva, relevo e ocorrências na mesma tela" },
      { label: "Participação", value: "Reporte de ocorrência em três passos pelo celular, com moderação e detecção de duplicados" },
      { label: "Alertas", value: "Avisos pelo Telegram quando o índice sobe e quando volta ao normal" },
      { label: "Sem internet", value: "App instalável que guarda o reporte e envia quando a conexão volta" },
    ],
    highlight: false,
  },
];

export const languages: Language[] = [
  { name: "Português", level: "Nativo" },
  { name: "Inglês", level: "Avançado" },
  { name: "Japonês", level: "Básico" },
  { name: "Libras", level: "Iniciante" },
];

export const certifications: string[] = [];
