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
    title: "O sistema rodando aqui",
    intro:
      "Estes são os componentes do Solidum NF funcionando de verdade, sem banco de dados e com notas inventadas. Arraste um cartão do celular para a direita para aprovar, ou toque nele para abrir a nota no computador.",
    desktop: "No computador: a nota montada a partir do XML",
    phone: "No celular: a tela da obra",
    fictitious: "Fornecedores, valores e CNPJs fictícios. Nenhum dado da empresa.",
    phoneFrame: "Solidum NF no celular, tela da obra com notas fictícias",
    desktopFrame: "Solidum NF no computador, nota fiscal fictícia aberta",
    interfaceLanguage: "",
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
    hours: (h: number) => `${h} horas`,
    modules: "Módulos do curso",
    certificatePdf: "Certificado (PDF)",
    verifyCredly: "Verificar no Credly",
    badgeAlt: (name: string, issuer: string, date: string) =>
      `Selo ${name}, emitido pela ${issuer} em ${date}`,
  },
  contact: {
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
    title: "The system, running here",
    intro:
      "These are the real Solidum NF components, running without a database on made-up invoices. Drag a card on the phone to the right to approve it, or tap it to open the invoice on the computer.",
    desktop: "On the computer: the invoice rendered from its XML",
    phone: "On the phone: the job site screen",
    fictitious: "Suppliers, amounts and tax IDs are fictitious. No company data.",
    phoneFrame: "Solidum NF on a phone, job site screen with fictitious invoices",
    desktopFrame: "Solidum NF on a computer, fictitious invoice open",
    interfaceLanguage: "The system's interface is in Portuguese, as used by the team.",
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
    hours: (h: number) => `${h} hours`,
    modules: "Course modules",
    certificatePdf: "Certificate (PDF)",
    verifyCredly: "Verify on Credly",
    badgeAlt: (name: string, issuer: string, date: string) =>
      `${name} badge, issued by ${issuer} in ${date}`,
  },
  contact: {
    window: "contact",
    copy: "copy",
    copied: "copied",
    sendEmail: "send e-mail",
  },
};
