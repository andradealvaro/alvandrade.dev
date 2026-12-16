// English version of the resume. Links, images, numbers and badge data come
// from the Portuguese file, so only the wording lives here.
import * as pt from "./resumeData";
import type {
  AboutLayer,
  AcademyCourse,
  CertificationTrack,
  Course,
  Education,
  FortinetCourse,
  Experience,
  Language,
  PersonalInfo,
  Project,
  SkillCategory,
} from "./resumeData";

const bySlug = <T extends { slug: string }>(items: T[], slug: string): T => {
  const item = items.find((i) => i.slug === slug);
  if (!item) throw new Error(`[resumeData.en] missing slug: ${slug}`);
  return item;
};

export const personal: PersonalInfo = {
  ...pt.personal,
  heroSub:
    "5th-semester student at UCP and IT Assistant at Solidum Construtora, where I shipped three web systems to production.",
  title: "Computer Engineering · Full-Stack Development",
  location: "Petrópolis, RJ, Brazil",
  summary:
    "Computer Engineering student working in full-stack development (Next.js, React, TypeScript, PostgreSQL) and corporate IT support. I designed and built three web systems now in production at Solidum Construtora: an invoice platform with AI-assisted data extraction, a corporate intranet and a customer satisfaction survey with analytics dashboards, all with a relational database, authentication, access control, continuous deployment and a phone-first experience.",
  heroIntro:
    "Computer Engineering student focused on full-stack software development and the architecture of business systems.",
  heroPoints: [
    {
      label: "Document reading with AI",
      text: "XML is parsed directly; PDFs and photos go through AI with a second provider as fallback, then are checked against check digits, QR codes and barcodes.",
    },
    {
      label: "Permissions in the database",
      text: "Role-based access enforced with Row Level Security, not just hidden in the interface.",
    },
    {
      label: "Built for the phone",
      text: "Installable app, camera scanner and an offline queue for when the connection drops.",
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
    category: "AI, Mobile & Testing",
    items: ["Claude API", "Gemini API", "OpenAI API", "PWA", "Web Push", "Vitest", "Playwright"],
  },
  {
    category: "Security",
    items: [
      "FortiGate",
      "Kali Linux",
      "Nmap",
      "Metasploit",
      "Wireshark",
      "Burp Suite",
      "Penetration testing",
      "Vulnerability assessment",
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
      "Remote support",
      "Sienge",
      "Advanced Excel",
    ],
  },
];

export const experience: Experience[] = [
  {
    company: "Solidum Construtora",
    role: "IT Assistant",
    period: "2026 — present",
    location: "Petrópolis, RJ",
    bullets: [
      "Technical support for office and construction site staff, much of it by remote access: issues with Windows, e-mail, Office 365 and access to company systems.",
      "User administration in Active Directory: creating accounts, passwords, groups and permissions by department.",
      "Access to file server folders: mapping network drives, folder permissions and fixing access failures.",
      "Support for the Sienge ERP, where I standardized access profiles by department, and permission management in SharePoint.",
      "Development and maintenance of three internal web systems, described in the projects section: from gathering requirements with each department to release, backups and fixes, with the help of AI tools.",
      "Equipment inventory and user manuals, organized in the internal portal I built.",
      "Report automation and spreadsheet standardization with Python and VBA.",
    ],
  },
  {
    company: "Helga's Brot",
    role: "Administrative Assistant",
    period: "2023 — 2026",
    location: "Petrópolis, RJ",
    bullets: [
      "Financial control (accounts payable and receivable) and organization of administrative and operational documents.",
      "Built management spreadsheets in Excel that cut the time to close recurring reports.",
      "Supplier relations and first-level internal technical support (hardware and peripherals).",
    ],
  },
];

export const education: Education[] = [
  {
    institution: "Universidade Católica de Petrópolis (UCP)",
    degree: "Bachelor's in Computer Engineering",
    period: "in progress — 5th semester",
    coursework: ["Programming 2 in MATLAB (2026/2)", "Programming in C"],
    extension: {
      name: "SOS Petrópolis",
      description:
        "A community map that brings together measured rainfall, weather forecasts and incidents reported by the people of Petrópolis.",
      href: "#projetos",
    },
  },
];

const nf = bySlug(pt.projects, "solidum-nf");
const hub = bySlug(pt.projects, "solidum-hub");
const survey = bySlug(pt.projects, "solidum-satisfacao");
const sos = bySlug(pt.projects, "sos-petropolis");

export const projects: Project[] = [
  {
    ...nf,
    name: "Solidum NF — Invoice Management",
    summary:
      "Web and mobile platform that centralizes receiving, data extraction and approval of invoices between a construction company's sites and its office.",
    problem:
      "Invoices were entered by hand for each site, with typing errors, duplicates and little record of who had processed each document.",
    approach:
      "Extraction runs on the server: XML is parsed directly; PDFs and photos go through an AI model, with a second provider as fallback. Deterministic checks run on top of that reading, such as check digits and QR code and barcode decoding, so a doubtful field is sent to review instead of being saved with a wrong value.",
    stats: [
      { value: nf.stats?.[0]?.value ?? 0, label: "automated test files" },
      { value: nf.stats?.[1]?.value ?? 0, label: "database migrations" },
      { value: nf.stats?.[2]?.value ?? 0, label: "pull requests" },
    ],
    details: [
      { label: "Permissions", value: "Access by role and by construction site, enforced in the database with Row Level Security" },
      { label: "Review", value: "Document beside the fields, values highlighted in the PDF text, keyboard shortcuts and possible-duplicate alerts" },
      { label: "Phone", value: "Installable app (PWA) with camera scanner, offline queue, swipe-to-approve and push notifications" },
      { label: "Productivity", value: "Plain-language search with no AI cost, bulk approval with undo, and PDF and Excel reports" },
      { label: "Reliability", value: "Automated tests over the business rules, error monitoring and encrypted daily backups" },
    ],
  },
  {
    ...hub,
    name: "Portal Solidum — Corporate Intranet",
    summary:
      "Internal portal that brings IT tickets, staff, documents, manuals, equipment, vehicles, announcements and access to the other systems into a single entry point.",
    problem:
      "Company information and internal requests had no single place to be found and followed up.",
    approach:
      "A standalone application with its own database and authentication, separate from the other systems, and admin areas by role. Indicators come from real database data and the interface follows the same pattern on desktop and phone.",
    details: [
      { label: "Tickets", value: "Ready-made templates, markup on photos, a timeline and offline ticket creation that syncs later" },
      { label: "Assets", value: "Equipment and vehicle tracking with preventive maintenance, reminders, QR codes and export" },
      { label: "Search", value: "Command palette and search that understands simple phrases" },
      { label: "Phone", value: "Installable app (PWA) with push notifications and support for files shared from other apps" },
      { label: "Continuity", value: "Encrypted daily backups and interface tests with Playwright" },
    ],
  },
  {
    ...survey,
    name: "Solidum Satisfação — Customer Survey",
    summary:
      "Customer satisfaction survey system with a configurable questionnaire and an analytics dashboard for the board.",
    problem:
      "Surveys run through one-off forms make it hard to keep history, segment answers and compare results over time.",
    approach:
      "The database is modeled so the questionnaire is data, not code: questions and scales live in tables, so changing the form needs no deploy. Respondents use their own link, with no login. Insights and the executive summary come from statistical rules instead of AI, so the system has no recurring API cost.",
    details: [
      { label: "Dashboard", value: "Executive indicators, satisfaction and NPS over time and a heat map by section" },
      { label: "Comments", value: "Sentiment and topic classification by Portuguese keywords, with no external call" },
      { label: "Reports", value: "Individual responses and a consolidated report in PDF" },
      { label: "Automation", value: "Scheduled e-mail invitations, reminders and low-satisfaction alerts" },
    ],
  },
  {
    ...sos,
    name: "SOS Petrópolis — Rain and Incidents",
    summary:
      "UCP extension project: a community map that combines rain gauge data, weather forecasts and incidents reported by the people of Petrópolis.",
    problem:
      "During heavy rain, measurements, forecasts and residents' reports are scattered across different sources.",
    approach:
      "Public data from CEMADEN and Open-Meteo feed an indicative five-level risk index, which does not replace the Civil Defense. The whole solution was designed to run only on free services.",
    details: [
      { label: "Map", value: "Rain stations, terrain and incidents on the same screen" },
      { label: "Participation", value: "Three-step incident reporting from the phone, with moderation and duplicate detection" },
      { label: "Alerts", value: "Telegram notices when the index rises and when it returns to normal" },
      { label: "Offline", value: "Installable app that stores the report and sends it once the connection is back" },
    ],
  },
];

export const languages: Language[] = [
  { name: "Portuguese", level: "Native" },
  { name: "English", level: "Advanced" },
  { name: "Japanese", level: "Basic" },
  { name: "Brazilian Sign Language", level: "Beginner" },
];

const rowLabels = [
  "invoices recorded",
  "in the last 30 days",
  "construction sites served",
  "people using it",
];

export const productionSnapshot: typeof pt.productionSnapshot = {
  ...pt.productionSnapshot,
  recordedOn: "recorded on December 8, 2026",
  rows: pt.productionSnapshot.rows.map((row, i) => ({ ...row, label: rowLabels[i] ?? row.label })),
  since: "Jul 2026",
};

export const aboutLead =
  "I work at both ends of IT: I support the people who use the systems and build the ones they rely on every day. That is why I think about the whole piece of software, from access to the screen.";

const nfStats = nf.stats ?? [];

export const aboutLayers: AboutLayer[] = [
  {
    key: "access",
    title: "Support and access",
    body: "Remote support for the office and construction sites, with Active Directory, Office 365 and server folders. Each account gets only the access its role needs.",
    evidence: "Fortinet NSE 1, 2 and 3",
  },
  {
    key: "data",
    title: "Database",
    body: "Relational modeling, versioned migrations and permissions enforced in the database itself with Row Level Security.",
    evidence: `${nfStats[1]?.value ?? 0} migrations`,
  },
  {
    key: "rules",
    title: "Business rules",
    body: "Gathered with the people who use them and covered by tests before they become screens. Spreadsheets and manual routines become systems with an audit trail.",
    evidence: `${nfStats[0]?.value ?? 0} test files`,
  },
  {
    key: "screen",
    title: "Interface",
    body: "Designed for desktop and phone, with an installable app, camera scanner and offline use.",
    evidence: "3 systems in production",
  },
];

export const howIWork =
  "I use Claude Code, Codex and other AI tools to investigate problems and to build. The design is mine: I work out the business rules with the people who will use the system, define the solution and, from there, build, review, test and ship it to production.";

const courseText: Record<string, Pick<Course, "date" | "description">> = {
  "building-with-the-claude-api": {
    date: "Dec 8, 2026",
    description: "API calls, tool use, RAG, prompt caching, MCP and agents.",
  },
  "building-effective-human-agent-teams": {
    date: "Dec 7, 2026",
    description: "How to split work between people and agents and review what they deliver.",
  },
  "ai-fluency-framework-foundations": {
    date: "Dec 7, 2026",
    description: "Delegation, description, discernment and diligence when working with AI.",
  },
  "ai-capabilities-and-limitations": {
    date: "Dec 7, 2026",
    description: "Where the model gets it right, where it makes things up and how context changes the answer.",
  },
  "claude-101": {
    date: "Dec 8, 2026",
    description: "Prompts, projects and skills in day-to-day work.",
  },
};

export const courses: Course[] = pt.courses.map((c) => ({ ...c, ...courseText[c.slug] }));

export const fortinetTrack: CertificationTrack = {
  ...pt.fortinetTrack,
  name: "Fortinet NSE 1, NSE 2 and NSE 3",
  summary:
    "The first three certifications in Fortinet's NSE program, each earned by exam. They range from the basics of network, endpoint and cloud security to the day-to-day operation of a FortiGate.",
  covered:
    "NSE 1 and 2: the Zero Trust model (assume breach, least privilege, microsegmentation and the Kipling method for writing policy), how firewalls evolved from packet filters to stateful, UTM and NGFW with deep inspection and sandboxing, switch security (CAM table, MAC flooding, port security and 802.1X), NAC and access control models (DAC, RBAC and ABAC), SSO with Kerberos, SAML and OAuth, endpoint protection with EPP and EDR, DLP, WAF and e-mail filtering against phishing and ransomware, virtualization and cloud security with CASB, and how priorities differ between IT and OT.\n\nNSE 3: operating FortiGate 7.6, with NAT and transparent modes, static routes and administrative distance, firewall policies and security profiles (antivirus, IPS, web filtering by FortiGuard category and application control), SSL inspection and flow versus proxy modes, local and remote authentication with user groups, administrator profiles and trusted hosts, high availability (active-passive, active-active, override and primary election), FortiLink with FortiSwitch, IPsec VPN with IKEv2, Security Fabric with security rating and automation, FortiCloud, logging and configuration backup.",
  applied:
    "In the systems I maintain, access is decided in the database with Row Level Security by role and by site, not just hidden in the interface; there is TOTP two-factor authentication, a CSP policy that limits where the browser can send data and encrypted daily backups with a public key whose private key stays off the server. In support work, the same principle applies to Active Directory accounts and groups: each person gets only the access their role needs. The way NSE 3 trains you to read a policy (who starts the traffic, where it goes, with which service and under which inspection profile, evaluated in order) is the same way I review permissions and access rules.",
  items: pt.fortinetTrack.items.map((item) => ({
    ...item,
    earnedOn: "Dec 2026",
    validUntil: "Dec 2028",
  })),
};

export const fortinetCourses: FortinetCourse[] = pt.fortinetCourses.map((c) => ({
  ...c,
  description:
    "FortiOS 8.0 administration course, with a Fortinet completion letter for ISC2 continuing professional education (CPE) credit.",
  earnedOn: "Dec 2026",
}));

const ciscoText: Record<string, Pick<AcademyCourse, "description" | "earnedOn" | "modules">> = {
  "cisco-linux-essentials": {
    description:
      "Linux fundamentals over 70 hours, with 24 hands-on labs in a virtual machine: the command line, files and permissions, users and groups, backups, shell scripting and system security.",
    earnedOn: "Dec 2026",
  },
  "cisco-ethical-hacker": {
    description:
      "Offensive security in practice: passive and active reconnaissance, vulnerability scanning and analysis, attacks on networks, web applications, cloud and mobile devices, social engineering, post-exploitation and writing the final report of a penetration test.",
    earnedOn: "Dec 2026",
    modules: [
      "Introduction to Ethical Hacking and Penetration Testing",
      "Planning and Scoping a Penetration Testing Assessment",
      "Information Gathering and Vulnerability Scanning",
      "Exploiting Wired and Wireless Networks",
      "Exploiting Application-Based Vulnerabilities",
      "Cloud, Mobile, and IoT Security",
      "Performing Post-Exploitation Techniques",
      "Tools and Code Analysis",
      "Reporting and Communication",
    ],
  },
  "cisco-python-essentials-1": {
    description:
      "Programming fundamentals with Python, in partnership with the OpenEDG Python Institute: variables and operators, conditionals and loops, lists, tuples and dictionaries, functions and exception handling.",
    earnedOn: "Dec 2026",
    modules: [
      "Introduction to Python and computer programming",
      "Data types, variables, basic input and output, and basic operators",
      "Boolean values, conditionals, loops, lists, and logical and bitwise operations",
      "Functions, tuples, dictionaries, exceptions, and data processing",
    ],
  },
  "cisco-python-essentials-2": {
    description:
      "Intermediate Python, in partnership with the OpenEDG Python Institute: modules, packages and PIP, exceptions, file processing and object-oriented programming. Prepares for the PCAP certification.",
    earnedOn: "Dec 2026",
    modules: [
      "Modules, packages and PIP",
      "Strings, string and list methods, exceptions",
      "Object-oriented programming",
      "Miscellaneous",
    ],
  },
  "cisco-javascript-essentials-1": {
    description:
      "JavaScript fundamentals, in partnership with the OpenEDG JS Institute: syntax, variables and data types, operators, flow control, functions, error handling and debugging.",
    earnedOn: "Dec 2026",
  },
  "cisco-javascript-essentials-2": {
    description:
      "Intermediate JavaScript, in partnership with the OpenEDG JS Institute: objects, prototypes, classes and inheritance, Map and Set, JSON, regular expressions and asynchronous programming.",
    earnedOn: "Dec 2026",
  },
};

export const ciscoCourses: AcademyCourse[] = pt.ciscoCourses.map((c) => ({
  ...c,
  ...ciscoText[c.slug],
}));

export const coursesInProgress = pt.coursesInProgress;
