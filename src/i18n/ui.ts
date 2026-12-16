// Interface text that lives in the components, not in the resume data.
// The Portuguese object is the reference shape; English must match it.

export const uiPt = {
  htmlLang: "pt-BR",
  meta: {
    title: "alv.dev — Álvaro Andrade",
    description:
      "Estudante de Engenharia da Computação e Auxiliar de TI. Três sistemas web em produção, Fortinet NSE 1 a 3, Cisco Ethical Hacker e Linux Essentials.",
    ogAlt: "Álvaro Andrade, Engenharia de Computação e desenvolvimento full-stack",
    ogLocale: "pt_BR",
  },
  og: {
    role: "Engenharia de Computação · Desenvolvimento full-stack",
    statusCommand: "solidum-nf --status",
    credentials: "Fortinet NSE 1–3 · Cisco Ethical Hacker · Linux Essentials",
  },
  nav: {
    about: "Sobre",
    experience: "Experiência",
    projects: "Projetos",
    courses: "Certificações",
    education: "Formação",
  },
  languageSwitch: {
    label: "Idioma",
    other: "Read in English",
  },
  themeToggle: "Alternar tema",
  hero: {
    roles: [
      ">_ Engenharia de Computação",
      ">_ Desenvolvimento full-stack",
      ">_ Tecnologia da Informação",
      ">_ :)",
    ],
    viewProjects: "Ver projetos",
    contact: "Entrar em contato",
  },
  snake: {
    exit: "sair",
    best: "recorde",
    controls: "Controles do jogo",
    hint: "ou deslize o dedo no tabuleiro",
    up: "Cima",
    down: "Baixo",
    left: "Esquerda",
    right: "Direita",
  },
  heroTerminal: {
    production: "produção",
    since: "em produção desde",
  },
  about: { eyebrow: "Perfil", title: "Sobre", layersLabel: "Camadas em que trabalho" },
  experience: { eyebrow: "Trajetória", title: "Experiência profissional" },
  projects: {
    eyebrow: "Trabalho",
    title: "Projetos",
    details: "Ver detalhes",
    featuredDetails: "Ver arquitetura & detalhes",
    howIWork: "Como eu trabalho.",
  },
  showcase: {
    title: "Uma prévia do sistema usado na Construtora Solidum LTDA",
    disclaimer:
      "O sistema original é de propriedade da Construtora Solidum LTDA. As telas reproduzem a interface com dados fictícios.",
    label: "Telas iniciais do Solidum NF no computador e no celular, com dados fictícios",
  },
  projectModal: {
    close: "Fechar",
    problem: "problema",
    approach: "abordagem",
    implementation: "implementação",
  },
  skills: {
    eyebrow: "Toolkit",
    title: "Tech Stack",
    intro: "Visão geral das tecnologias e ferramentas com as quais desenvolvo diariamente.",
  },
  education: {
    eyebrow: "Formação",
    title: "Formação acadêmica",
    coursework: "Disciplinas",
    extension: "Extensão",
    languages: "Idiomas",
  },
  courses: {
    eyebrow: "Aprendizado",
    title: "Certificações e cursos",
    fortinetHeading: "Cursos da Fortinet",
    ciscoHeading: "Cursos da Cisco Networking Academy",
    claudeHeading: "Cursos da Claude Academy",
    completed: "Cursos concluídos",
    verify: "Verificar",
    verifyBadge: "Verificar selo",
    verifyAria: (name: string) => `Verificar o selo ${name} na Claude Academy`,
    claudeBadgeAlt: (name: string, date: string) =>
      `Selo de conclusão do curso ${name}, Claude Academy, emitido em ${date}`,
    inProgress: "Em andamento:",
    and: " e ",
  },
  certification: {
    active: "Ativas",
    listLabel: "Certificações",
    exam: (exam: string) => `Prova ${exam}`,
    validity: (from: string, to: string) => `${from} até ${to}`,
    certificate: "Certificado",
    openCertificate: (name: string, issuer: string) =>
      `Abrir o certificado ${name} (PDF), ${issuer}`,
    showFront: (level: string) => `Mostrar o selo ${level} na frente`,
    verifyBadge: (name: string) => `Verificar o selo ${name} no Credly`,
    badgeAlt: (name: string, issuer: string, date: string) =>
      `Selo ${name}, emitido pelo ${issuer} em ${date}`,
    verifyFortinet: "Verificar na Fortinet",
    showDetails: "Ver o que as provas cobriram",
    hideDetails: "Esconder os detalhes",
    covered: "O que as provas cobriram",
    applied: "Como isso aparece no meu trabalho",
    skills: "Competências adquiridas: ",
  },
  academyCard: {
    topics: { security: "Segurança", systems: "Sistemas e redes", programming: "Programação" },
    skills: "Competências do selo",
    hours: (h: number) => `${h} horas`,
    modules: "Módulos do curso",
    certificatePdf: "Certificado",
    verifyCredly: "Credly",
  },
  contact: {
    headline: "Vamos construir algo incrível juntos.",
    sub: "Tem um projeto ou uma vaga em mente? Me manda uma mensagem.",
    window: "contato",
    copy: "copiar",
    copied: "copiado",
    sendEmail: "enviar e-mail",
  },
};

export type Ui = typeof uiPt;

export const uiEn: Ui = {
  htmlLang: "en",
  meta: {
    title: "alv.dev — Álvaro Andrade",
    description:
      "Computer Engineering student and IT assistant. Three web systems in production, Fortinet NSE 1 to 3, Cisco Ethical Hacker and Linux Essentials.",
    ogAlt: "Álvaro Andrade, Computer Engineering and full-stack development",
    ogLocale: "en_US",
  },
  og: {
    role: "Computer Engineering · Full-stack development",
    statusCommand: "solidum-nf --status",
    credentials: "Fortinet NSE 1–3 · Cisco Ethical Hacker · Linux Essentials",
  },
  nav: {
    about: "About",
    experience: "Experience",
    projects: "Projects",
    courses: "Certifications",
    education: "Education",
  },
  languageSwitch: {
    label: "Language",
    other: "Ler em português",
  },
  themeToggle: "Toggle theme",
  hero: {
    roles: [
      ">_ Computer Engineering",
      ">_ Full-stack development",
      ">_ Information Technology",
      ">_ :)",
    ],
    viewProjects: "See projects",
    contact: "Get in touch",
  },
  snake: {
    exit: "quit",
    best: "best",
    controls: "Game controls",
    hint: "or swipe on the board",
    up: "Up",
    down: "Down",
    left: "Left",
    right: "Right",
  },
  heroTerminal: {
    production: "production",
    since: "in production since",
  },
  about: { eyebrow: "Profile", title: "About", layersLabel: "Layers I work on" },
  experience: { eyebrow: "Path", title: "Work experience" },
  projects: {
    eyebrow: "Work",
    title: "Projects",
    details: "See details",
    featuredDetails: "See architecture & details",
    howIWork: "How I work.",
  },
  showcase: {
    title: "A preview of the system used at Construtora Solidum LTDA",
    disclaimer:
      "The original system is the property of Construtora Solidum LTDA. These screens reproduce its interface with fictitious data.",
    label: "Solidum NF home screens on a computer and a phone, with fictitious data",
  },
  projectModal: {
    close: "Close",
    problem: "problem",
    approach: "approach",
    implementation: "implementation",
  },
  skills: {
    eyebrow: "Toolkit",
    title: "Tech Stack",
    intro: "The technologies and tools I build with day to day.",
  },
  education: {
    eyebrow: "Education",
    title: "Education",
    coursework: "Coursework",
    extension: "Extension project",
    languages: "Languages",
  },
  courses: {
    eyebrow: "Learning",
    title: "Certifications and courses",
    fortinetHeading: "Fortinet courses",
    ciscoHeading: "Cisco Networking Academy courses",
    claudeHeading: "Claude Academy courses",
    completed: "Completed courses",
    verify: "Verify",
    verifyBadge: "Verify badge",
    verifyAria: (name: string) => `Verify the ${name} badge on Claude Academy`,
    claudeBadgeAlt: (name: string, date: string) =>
      `Completion badge for ${name}, Claude Academy, issued on ${date}`,
    inProgress: "In progress:",
    and: " and ",
  },
  certification: {
    active: "Active",
    listLabel: "Certifications",
    exam: (exam: string) => `Exam: ${exam}`,
    validity: (from: string, to: string) => `${from} to ${to}`,
    certificate: "Certificate",
    openCertificate: (name: string, issuer: string) =>
      `Open the ${name} certificate (PDF), ${issuer}`,
    showFront: (level: string) => `Bring the ${level} badge to the front`,
    verifyBadge: (name: string) => `Verify the ${name} badge on Credly`,
    badgeAlt: (name: string, issuer: string, date: string) =>
      `${name} badge, issued by ${issuer} in ${date}`,
    verifyFortinet: "Verify with Fortinet",
    showDetails: "See what the exams covered",
    hideDetails: "Hide the details",
    covered: "What the exams covered",
    applied: "Where it shows up in my work",
    skills: "Skills earned: ",
  },
  academyCard: {
    topics: { security: "Security", systems: "Systems and networks", programming: "Programming" },
    skills: "Badge skills",
    hours: (h: number) => `${h} hours`,
    modules: "Course modules",
    certificatePdf: "Certificate",
    verifyCredly: "Credly",
  },
  contact: {
    headline: "Let's build something incredible together.",
    sub: "Have a project or a role in mind? Send me a message.",
    window: "contact",
    copy: "copy",
    copied: "copied",
    sendEmail: "send e-mail",
  },
};
