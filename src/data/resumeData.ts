export interface HeroPoint {
  label: string;
  text: string;
}

export interface PersonalInfo {
  name: string;
  heroSub: string;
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
  // Subjects and languages from the course worth naming on their own.
  coursework?: string[];
  // University extension project tied to the degree.
  extension?: { name: string; description: string; href: string };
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
  stats?: { value: number; label: string }[];
}

export interface Language {
  name: string;
  level: string;
}

export const personal: PersonalInfo = {
  name: "Álvaro Andrade",
  heroSub:
    "Cursando o 5º período na UCP e Auxiliar de TI na Solidum Construtora, onde coloquei três sistemas web em produção.",
  title: "Engenharia de Computação · Desenvolvimento Full-Stack",
  location: "Petrópolis, RJ",
  email: "alvaro.andrade@solidum.com.br",
  phone: "(24) 99917-1876",
  github: "https://github.com/andradealvaro",
  linkedin: "",
  summary:
    "Estudante de Engenharia da Computação com atuação em desenvolvimento full-stack (Next.js, React, TypeScript, PostgreSQL) e suporte técnico corporativo. Projetei e implementei três sistemas web em produção para a Solidum Construtora: uma plataforma de notas fiscais com extração automatizada via IA, um portal interno corporativo e um sistema de pesquisa de satisfação com dashboards analíticos, todos com banco de dados relacional, autenticação, controle de acesso, deploy contínuo e uso pensado também para o celular.",
  heroIntro:
    "Estudante de Engenharia da Computação focado no desenvolvimento de software full-stack e arquitetura de sistemas corporativos.",
  heroPoints: [
    {
      label: "Leitura de documentos com IA",
      text: "XML lido direto; PDF e foto passam por IA com um segundo provedor de reserva e são conferidos por dígito verificador, QR code e código de barras.",
    },
    {
      label: "Permissão no banco",
      text: "Controle de acesso por perfil aplicado com Row Level Security, não só escondido na tela.",
    },
    {
      label: "Pensado para o celular",
      text: "App instalável, leitor pela câmera e fila para quando a internet cai.",
    },
  ],
};

export const skills: SkillCategory[] = [
  {
    category: "Languages",
    items: ["TypeScript", "JavaScript", "Python", "SQL", "MATLAB", "C"],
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
    items: ["Claude API", "Gemini API", "OpenAI API", "PWA", "Web Push", "Vitest", "Playwright"],
  },
  {
    // Tools from the Fortinet NSE 3 and Cisco Ethical Hacker labs.
    category: "Segurança",
    items: [
      "FortiGate",
      "Kali Linux",
      "Nmap",
      "Metasploit",
      "Wireshark",
      "Burp Suite",
      "Pentest",
      "Análise de vulnerabilidades",
    ],
  },
  {
    category: "Tools & Infra",
    items: [
      "Git",
      "Claude Code",
      "Codex",
      "Vercel",
      "GitHub Actions",
      "Figma",
      "Active Directory",
      "Linux",
      "Office 365",
      "Acesso remoto",
      "Sienge",
      "Excel avançado",
    ],
  },
];

export const experience: Experience[] = [
  {
    company: "Solidum Construtora",
    role: "Auxiliar de TI",
    period: "2026 — atual",
    location: "Petrópolis, RJ",
    bullets: [
      "Suporte técnico aos usuários do escritório e das obras, boa parte por acesso remoto: problemas no Windows, no e-mail, no Office 365 e no acesso aos sistemas.",
      "Administração de usuários no Active Directory: criação de contas, senhas, grupos e permissões por setor.",
      "Acesso às pastas do servidor de arquivos: mapeamento de unidades de rede, permissões de pasta e solução de falhas de acesso.",
      "Suporte ao ERP Sienge, onde padronizei os perfis de acesso por setor, e administração de permissões no SharePoint.",
      "Desenvolvimento e manutenção de três sistemas web internos, descritos na seção de projetos: do levantamento com os setores à publicação, aos backups e às correções, com apoio de ferramentas de IA.",
      "Inventário de equipamentos e manuais para os usuários, organizados no portal interno que desenvolvi.",
      "Automação de relatórios e padronização de planilhas com Python e VBA.",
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
    coursework: ["Programação 2 em MATLAB (2026/2)", "Programação em C"],
    extension: {
      name: "SOS Petrópolis",
      description:
        "Mapa comunitário que cruza chuva medida, previsão do tempo e ocorrências relatadas pela população de Petrópolis.",
      href: "#projetos",
    },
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
    stats: [
      { value: 118, label: "arquivos de teste automatizado" },
      { value: 265, label: "migrações de banco" },
      { value: 233, label: "pull requests" },
    ],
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

// Números copiados à mão do sistema em produção (sem API ligada ao site).
// Para atualizar: trocar os valores e a data do registro.
export const productionSnapshot = {
  system: "solidum-nf",
  recordedOn: "registro de 8 de dezembro de 2026",
  rows: [
    { label: "notas fiscais registradas", value: 3618 },
    { label: "nos últimos 30 dias", value: 632 },
    { label: "obras atendidas", value: 24 },
    { label: "pessoas usando", value: 32 },
  ],
  since: "jul/2026",
};

export interface AboutLayer {
  key: string;
  title: string;
  body: string;
  evidence: string;
}

export const aboutLead =
  "Trabalho nas duas pontas da TI: dou suporte a quem usa e desenvolvo os sistemas do dia a dia. Por isso penso o software inteiro, do acesso até a tela.";

const nfStats = projects.find((p) => p.slug === "solidum-nf")?.stats ?? [];
const nfStat = (label: string) => nfStats.find((s) => s.label.includes(label))?.value;

// Read top to bottom as the stack is built: access first, screen last.
export const aboutLayers: AboutLayer[] = [
  {
    key: "acesso",
    title: "Suporte e acessos",
    body: "Suporte remoto ao escritório e às obras, com Active Directory, Office 365 e pastas do servidor. Cada conta recebe só o acesso que a função pede.",
    evidence: "Fortinet NSE 1, 2 e 3",
  },
  {
    key: "dados",
    title: "Banco de dados",
    body: "Modelagem relacional, migrações versionadas e permissão aplicada no próprio banco com Row Level Security.",
    evidence: `${nfStat("migra") ?? 0} migrações`,
  },
  {
    key: "regra",
    title: "Regra de negócio",
    body: "Levantada com quem usa e coberta por teste antes de virar tela. Planilha e rotina manual viram sistema com trilha de auditoria.",
    evidence: `${nfStat("teste") ?? 0} arquivos de teste`,
  },
  {
    key: "tela",
    title: "Interface",
    body: "Pensada para o computador e para o celular, com app instalável, leitor pela câmera e uso sem internet.",
    evidence: "3 sistemas em produção",
  },
];

export const howIWork =
  "Uso Claude Code, Codex e outras ferramentas de IA na apuração do problema e no desenvolvimento. O desenho é meu: levanto a regra de negócio com quem vai usar, defino a solução e, a partir dela, construo, reviso, testo e coloco em produção.";

export interface Course {
  slug: string;
  name: string;
  issuer: string;
  date: string;
  description: string;
  verifyUrl: string;
  image: string;
}

const verify = (code: string) => `https://academy.claude.com/verify/${code}`;

export const courses: Course[] = [
  {
    slug: "building-with-the-claude-api",
    name: "Building with the Claude API",
    issuer: "Claude Academy",
    date: "8 dez 2026",
    description: "Chamadas à API, uso de ferramentas, RAG, cache de prompt, MCP e agentes.",
    verifyUrl: verify("b924cb837082997f599ad1ca44f7bb78"),
    image: "/cursos/building-with-the-claude-api.webp",
  },
  {
    slug: "building-effective-human-agent-teams",
    name: "Building effective human-agent teams",
    issuer: "Claude Academy",
    date: "7 dez 2026",
    description: "Como dividir o trabalho entre pessoas e agentes e revisar o que eles entregam.",
    verifyUrl: verify("6426abdf9d892e98127140a6a9079408"),
    image: "/cursos/building-effective-human-agent-teams.webp",
  },
  {
    slug: "ai-fluency-framework-foundations",
    name: "AI Fluency: Framework and foundations",
    issuer: "Claude Academy",
    date: "7 dez 2026",
    description: "Delegação, descrição, discernimento e diligência no uso de IA.",
    verifyUrl: verify("43455599934390f72569288fe43666e1"),
    image: "/cursos/ai-fluency-framework-foundations.webp",
  },
  {
    slug: "ai-capabilities-and-limitations",
    name: "AI capabilities and limitations",
    issuer: "Claude Academy",
    date: "7 dez 2026",
    description: "Onde o modelo acerta, onde inventa e como o contexto muda a resposta.",
    verifyUrl: verify("6409ae92abe0450e7971849e0740293e"),
    image: "/cursos/ai-capabilities-and-limitations.webp",
  },
  {
    slug: "claude-101",
    name: "Claude 101",
    issuer: "Claude Academy",
    date: "8 dez 2026",
    description: "Prompts, projetos e skills no trabalho do dia a dia.",
    verifyUrl: verify("0adc2b7ef191b7393ccd0985ff0681eb"),
    image: "/cursos/claude-101.webp",
  },
];

export interface Certification {
  slug: string;
  level: string;
  name: string;
  exam: string;
  earnedOn: string;
  validUntil: string;
  certificateUrl: string;
  // Public verification link for this badge on Credly.
  verifyUrl: string;
  image: string;
}

export interface CertificationTrack {
  slug: string;
  name: string;
  issuer: string;
  summary: string;
  verifyUrl: string;
  covered: string;
  applied: string;
  // Skills Fortinet attaches to the badges on Credly.
  skills: string[];
  items: Certification[];
}

// Vendor certifications earned through exams, shown above the courses.
// Dates come from each certificate (Fortinet Training Institute). The newest
// level goes first: it is the badge shown in front.
export const fortinetTrack: CertificationTrack = {
  slug: "fortinet-nse",
  name: "Fortinet NSE 1, NSE 2 e NSE 3",
  issuer: "Fortinet Training Institute",
  summary:
    "As três primeiras certificações do programa NSE da Fortinet, obtidas com prova. Vão da base de segurança de redes, endpoint e nuvem até a operação do dia a dia de um FortiGate.",
  verifyUrl: "https://training.fortinet.com/admin/tool/certificate/index.php",
  covered:
    "NSE 1 e 2: modelo Zero Trust (assumir violação, menor privilégio, microssegmentação e o método Kipling para escrever política), a evolução do firewall do filtro de pacotes ao stateful, UTM e NGFW com inspeção profunda e sandbox, segurança de switch (tabela CAM, MAC flooding, port security e 802.1X), NAC e modelos de controle de acesso (DAC, RBAC e ABAC), SSO com Kerberos, SAML e OAuth, proteção de endpoint com EPP e EDR, DLP, WAF e filtro de e-mail contra phishing e ransomware, virtualização e segurança em nuvem com CASB e as diferenças de prioridade entre IT e OT.\n\nNSE 3: operação do FortiGate 7.6, com modos NAT e transparente, rotas estáticas e distância administrativa, políticas de firewall e perfis de segurança (antivírus, IPS, filtro web por categorias do FortiGuard e controle de aplicações), inspeção SSL e os modos flow e proxy, autenticação local e remota com grupos de usuários, perfis e trusted hosts de administrador, alta disponibilidade (ativo-passivo, ativo-ativo, override e eleição do primário), FortiLink com FortiSwitch, VPN IPsec com IKEv2, Security Fabric com security rating e automação, FortiCloud, logs e backup de configuração.",
  applied:
    "Nos sistemas que mantenho, o acesso é decidido no banco com Row Level Security por perfil e por obra, e não só escondido na tela; há 2FA por TOTP, uma política de CSP que limita para onde o navegador pode enviar dados e backup diário criptografado com chave pública, cuja chave privada fica fora do servidor. No suporte, o mesmo princípio vale para contas e grupos do Active Directory: cada pessoa recebe só o acesso que a função pede. A leitura de política que o NSE 3 treina (quem origina, para onde vai, com qual serviço e sob qual perfil de inspeção, avaliada em ordem) é a mesma que uso para revisar permissões e regras de acesso.",
  skills: [
    "Cybersecurity",
    "Network Security",
    "Firewalls",
    "Next Generation Firewall",
    "Iptables",
    "Cloud Infrastructure",
    "Threat Detection",
    "Threat Intelligence",
    "Threat Management",
    "Information Security Management",
    "Security Awareness",
  ],
  items: [
    {
      slug: "fortinet-nse-3",
      level: "NSE 3",
      name: "Fortinet NSE 3 Certified in Cybersecurity",
      exam: "FortiGate 7.6 Operator",
      earnedOn: "dez 2026",
      validUntil: "dez 2028",
      certificateUrl: "/certificados/fortinet-nse-3-certificado.pdf",
      verifyUrl: "https://www.credly.com/badges/dfb258d0-766a-4e85-b152-4771ae2d9851/public_url",
      image: "/certificados/fortinet-nse-3.webp",
    },
    {
      slug: "fortinet-nse-2",
      level: "NSE 2",
      name: "Fortinet NSE 2 Certified in Cybersecurity",
      exam: "Introduction to the NextGen Firewall",
      earnedOn: "dez 2026",
      validUntil: "dez 2028",
      certificateUrl: "/certificados/fortinet-nse-2-certificado.pdf",
      verifyUrl: "https://www.credly.com/badges/56f7d880-6310-4019-9205-45c3a6f2399c/public_url",
      image: "/certificados/fortinet-nse-2.webp",
    },
    {
      slug: "fortinet-nse-1",
      level: "NSE 1",
      name: "Fortinet NSE 1 Certified in Cybersecurity",
      exam: "Cybersecurity and Cloud Fundamentals",
      earnedOn: "dez 2026",
      validUntil: "dez 2028",
      certificateUrl: "/certificados/fortinet-nse-1-certificado.pdf",
      verifyUrl: "https://www.credly.com/badges/0814ac07-c287-4027-a0d6-3d457509f7d8/public_url",
      image: "/certificados/fortinet-nse-1.webp",
    },
  ],
};

// Course completed without an exam or badge, proven by a completion letter.
export interface FortinetCourse {
  slug: string;
  name: string;
  issuer: string;
  description: string;
  hours: number;
  earnedOn: string;
  certificateUrl: string;
}

export const fortinetCourses: FortinetCourse[] = [
  {
    slug: "fortios-8-administrator",
    name: "FortiOS 8.0 Administrator",
    issuer: "Fortinet Training Institute",
    description:
      "Curso de administração do FortiOS 8.0, com declaração de conclusão da Fortinet para créditos de educação continuada (CPE) do ISC2.",
    hours: 13,
    earnedOn: "dez 2026",
    certificateUrl: "/certificados/fortinet-fortios-8-administrator-certificado.pdf",
  },
];

// Groups of the Cisco course list, in the order they are shown.
export const COURSE_TOPICS = ["security", "systems", "programming"] as const;

export interface AcademyCourse {
  slug: string;
  name: string;
  topic: (typeof COURSE_TOPICS)[number];
  issuer: string;
  description: string;
  // Omitted when the issuer does not state a course workload.
  hours?: number;
  earnedOn: string;
  // Skills the course covers, as the issuer lists them on the badge.
  skills: string[];
  // Course modules, in order; the hours above are for the whole course.
  modules?: string[];
  certificateUrl: string;
  // Public verification link (Credly), when the issuer provides one.
  verifyUrl?: string;
  image: string;
}

// Cisco Networking Academy courses, each with a Credly badge and a PDF. The
// list groups them by topic, so a new course only needs an entry here (and its
// English text in resumeData.en.ts).
export const ciscoCourses: AcademyCourse[] = [
  {
    slug: "cisco-ethical-hacker",
    name: "Ethical Hacker",
    topic: "security",
    issuer: "Cisco Networking Academy",
    description:
      "Segurança ofensiva na prática: reconhecimento passivo e ativo, varredura e análise de vulnerabilidades, ataques a redes, aplicações web, nuvem e dispositivos móveis, engenharia social, pós-exploração e elaboração do relatório final de um teste de penetração.",
    hours: 70,
    earnedOn: "dez 2026",
    skills: [
      "Penetration Testing",
      "IoT Security",
      "Pentesting Tools",
      "Social Engineering",
      "Exploiting Networks",
      "Reporting",
      "Exploiting Applications",
      "Vulnerability Scanning",
      "Ethical Hacking",
      "Vulnerability Assessment",
    ],
    modules: [
      "Introdução ao Hacking Ético e Testes de Penetração",
      "Planejamento e escopo de uma avaliação de teste de penetração",
      "Coleta de informações e varredura de vulnerabilidades",
      "Exploração de redes com fio e sem fio",
      "Exploração de vulnerabilidades baseadas em aplicações",
      "Segurança de nuvem, móvel e IoT",
      "Execução de técnicas de pós-exploração",
      "Ferramentas e análise de código",
      "Relatórios e comunicação",
    ],
    certificateUrl: "/certificados/cisco-ethical-hacker-certificado.pdf",
    verifyUrl:
      "https://www.credly.com/badges/e8ba457a-1c7d-4b47-bf40-550234f8c6c3/public_url",
    image: "/certificados/cisco-ethical-hacker.webp",
  },
  {
    slug: "cisco-linux-essentials",
    name: "Linux Essentials",
    topic: "systems",
    issuer: "Cisco Networking Academy",
    description:
      "Fundamentos do Linux em 70 horas, com 24 laboratórios práticos numa máquina virtual: linha de comando, arquivos e permissões, usuários e grupos, backups, scripts de shell e segurança do sistema.",
    hours: 70,
    earnedOn: "dez 2026",
    skills: [
      "Basic Hardware Concepts",
      "Basic Scripting",
      "Closed Source Applications",
      "Command Line",
      "Creating/Restoring Backups",
      "File Management",
      "Linux OS Components",
      "Open Source Applications",
      "System Security",
      "User/Group Permissions",
    ],
    certificateUrl: "/certificados/cisco-linux-essentials-certificado.pdf",
    verifyUrl:
      "https://www.credly.com/earner/earned/share/5b7be41f-aa3b-4099-bee8-ebf8c2389267",
    image: "/certificados/cisco-linux-essentials.webp",
  },
  {
    slug: "cisco-python-essentials-1",
    name: "Python Essentials 1",
    topic: "programming",
    issuer: "Cisco Networking Academy",
    description:
      "Fundamentos de programação com Python, em parceria com o OpenEDG Python Institute: variáveis e operadores, decisões e repetição, listas, tuplas e dicionários, funções e tratamento de exceções.",
    hours: 30,
    earnedOn: "dez 2026",
    skills: [
      "Basic Python Programming",
      "Design, Develop, and Debug Scripts",
      "Procedural Programming",
      "Computer Programming",
      "Best Practices in Programming",
      "Analytical Thinking",
      "Algorithmic Thinking",
    ],
    modules: [
      "Introdução ao Python e à programação de computadores",
      "Tipos de dados, variáveis, entrada e saída e operadores básicos",
      "Valores booleanos, condicionais, laços, listas e operações lógicas e bit a bit",
      "Funções, tuplas, dicionários, exceções e processamento de dados",
    ],
    certificateUrl: "/certificados/cisco-python-essentials-1-certificado.pdf",
    verifyUrl:
      "https://www.credly.com/badges/537ce337-4a1e-4e2a-9a02-6272eab6d237/public_url",
    image: "/certificados/cisco-python-essentials-1.webp",
  },
  {
    slug: "cisco-python-essentials-2",
    name: "Python Essentials 2",
    topic: "programming",
    issuer: "Cisco Networking Academy",
    description:
      "Python em nível intermediário, em parceria com o OpenEDG Python Institute: módulos, pacotes e PIP, exceções, processamento de arquivos e programação orientada a objetos. Prepara para a certificação PCAP.",
    hours: 40,
    earnedOn: "dez 2026",
    skills: [
      "Object Oriented Programming",
      "Classes",
      "Objects",
      "Inheritance",
      "Polymorphism",
      "Methods",
      "Properties",
      "Exceptions",
      "Modules",
      "Packages",
      "PIP",
      "Iterators",
      "Generators",
      "Python",
    ],
    modules: [
      "Módulos, pacotes e PIP",
      "Strings, métodos de strings e listas e exceções",
      "Programação orientada a objetos",
      "Tópicos diversos",
    ],
    certificateUrl: "/certificados/cisco-python-essentials-2-certificado.pdf",
    verifyUrl:
      "https://www.credly.com/badges/44471e71-fe7e-4880-93af-8c3ffecfbbad/public_url",
    image: "/certificados/cisco-python-essentials-2.webp",
  },
  {
    slug: "cisco-javascript-essentials-1",
    name: "JavaScript Essentials 1",
    topic: "programming",
    issuer: "Cisco Networking Academy",
    description:
      "Fundamentos de JavaScript, em parceria com o OpenEDG JS Institute: sintaxe, variáveis e tipos de dados, operadores, controle de fluxo, funções, tratamento de erros e depuração.",
    earnedOn: "dez 2026",
    skills: [
      "Data Types",
      "Debugging",
      "Comments",
      "Conditional Execution",
      "Control Flow",
      "Errors",
      "Exceptions",
      "Functions",
      "Loops",
      "Operators",
      "Recursion",
      "Type Casting",
      "User Interaction",
      "Variables",
    ],
    certificateUrl: "/certificados/cisco-javascript-essentials-1-certificado.pdf",
    verifyUrl:
      "https://www.credly.com/badges/5a5affc1-3f3b-4837-80a7-c0413a0ca9b4/public_url",
    image: "/certificados/cisco-javascript-essentials-1.webp",
  },
  {
    slug: "cisco-javascript-essentials-2",
    name: "JavaScript Essentials 2",
    topic: "programming",
    issuer: "Cisco Networking Academy",
    description:
      "JavaScript em nível intermediário, em parceria com o OpenEDG JS Institute: objetos, protótipos, classes e herança, Map e Set, JSON, expressões regulares e programação assíncrona.",
    earnedOn: "dez 2026",
    skills: [
      "Property Management",
      "Array Techniques",
      "Comparison Strategies",
      "Deep Cloning",
      "Enumerating Properties",
      "Getters",
      "Inheritance",
      "Notation Nuances",
      "Object Manipulation",
      "Object Methods",
      "Prototypes",
      "Set and Map",
      "Setters",
      "Testing Techniques",
    ],
    certificateUrl: "/certificados/cisco-javascript-essentials-2-certificado.pdf",
    verifyUrl:
      "https://www.credly.com/badges/e088c6b1-5274-417c-b138-c5d632c85eee/public_url",
    image: "/certificados/cisco-javascript-essentials-2.webp",
  },
];

// Shown under the Cisco courses, so list only Cisco ones here.
export const coursesInProgress = [
  "Cisco Networking Devices and Initial Configuration",
];
