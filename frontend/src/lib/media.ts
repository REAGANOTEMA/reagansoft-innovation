import { asset } from './env';

/**
 * Every photograph and illustration used by the public site is registered
 * here. Each file lives in `/assets/img` and is resolved through the
 * PHP-injected asset base, so the same build works at a domain root or in a
 * sub-folder.
 *
 * The registry is deliberately curated: each page gets its own reel, every
 * service gets its own cover and the proof band rotates its photography by
 * route. Nothing is reused blindly just because it is available.
 */
export const MEDIA = {
  homepageHero: 'Homepage-hero.jpg',
  heroArchitecture: 'reagansoft-hero-architecture.webp',
  portfolioShowcase: 'Portfolio-showcase.jpg',
  administration: 'Administration-system.jpg',
  technology: 'Technology-graphics.jpg',
  engineering:
    'programming-software-interface-device-engineers-application-company-project-space-professional-solutions-systems-117127167.webp',
  design: 'ui-ux-designers-isometric-composition-with-small-people-creating-custom-design-web-site-3d-vector-illustration_1284-68939.webp',
  code: 'code.jpg',
  languages: 'the-language-we-use.jpg',
  mobileCore: 'software-core-mobile-1024x1024.png',
  businessWebsite: 'business-website.jpg',
  customSystem: 'custom-business-system.png',
  webMobileApps: 'web-and-mobile-app-development.webp',
  receiptsBilling: 'reciepts-and-billing-automation.webp',
  ecommerce: 'e-comerce-development.jpg',
  heroProcess: 'hero6.webp',
  aiAutomation: 'ai-automation.jpg',
  aiChatbots: 'AI-chatbots-for-customer-service.jpg',
  branding: 'branding-and-visual-identity-design.jpg',
  cybersecurity: 'cybersecurity-and-audit.jpg',
  digitalBooks: 'digital-books-and-publication.webp',
  softwareDevelopment: 'software-development.jpg',
  systemIntegration: 'system-intergration-and-payment.jpg',
  videoGames: 'video-game-development.webp',
  cover: 'cover.webp',
  codesBanner: 'codes-banner.webp',
  computerPortrait: 'computer-portrait.webp',
  founder: 'our-ceo-best-image.jpeg',
  ceoPortrait: 'our-ceo-best-image.jpeg',
  team: 'reagansoft-staffs.jpeg',
  teamFieldwork: 'our-staff-in-field-work-in-mbarara.jpeg',
  servicesShowcase: 'our-services.jpeg',
  bike: 'company-bike.jpeg',
  ceoBike: 'ceo-on-bike.jpeg',
  ceoIsrael: 'ceo-in-israel-with-his-friend.jpeg',
  funders: 'our funders-with-ceo.jpeg',
  officeVisitors: 'director-and-aliyah-and-joy-from-america-visiting-at-main-office-in-jinja.jpeg',
  founderGraduation:
    'director-in-gown-gradustion-in-idaho-usa-at-byu-university-image-with-bachelor-of-science-in-software-development.jpeg',
  remoteWork: 'LAMP-AND-LAPTOP-FOR-REMOTE-WORKERS.webp',
  hireDevelopers: 'hire-web-developers.webp',
  workspace: 'works-space.jpg',
  codingHome: 'coding-at-home-stockcake.jpg',
  everything: 'Software-Development-everything-you-need.png',
  developerClassroom: 'software-developer-classroom.jpg',
  developerServices: 'software-developer-services.jpg',
  sectors: 'software-developmentsectors.png',
  finance: 'the-role-of-it-and-software-development-for-the-finance-sector.png',
  keyRoles: 'key-roles-in-software-developements.jpg',
  topDevelopers: 'top-software-developers-graphics.jpeg',
  crossPlatform: 'perfect-developement-in-pc-mobile-views-engineering.png',
  logoParadise: 'paradise-logo.png',
  logoIganga: 'iganga-nursing-school-logo.png',
  logoSalem: 'salem-dominion-logo.png',
  logoAltar: 'logo-altar.png',
  logoAltarPhoto: 'logo-altar.jpeg',
  logoSalemPhoto: 'salem-dominion-logo.jpeg',
  logoReagansoft: 'rsi-logo.png',
  logoReagansoftWhite: 'rsi-logo-white.png',
  realLogo: 'reagansoft-logo.jpg',
  realLogoWhite: 'real-reagansoft-logo-white.png',
  founderAlt: 'founder.webp',
} as const;

export type MediaKey = keyof typeof MEDIA;

export const MEDIA_ALT: Record<MediaKey, string> = {
  homepageHero: 'Reagansoft Innovation engineers working in a modern technology studio',
  heroArchitecture: 'Cinematic 3D illustration of connected cloud infrastructure, secure data systems, analytics and digital engineering',
  portfolioShowcase: 'A curated showcase of digital products delivered by Reagansoft Innovation',
  administration: 'Reagansoft administration system dashboard with live operational records',
  technology: 'Technology graphics representing the Reagansoft engineering stack and infrastructure',
  engineering: 'Software engineers working together at modern development workstations',
  design: 'UI and UX designers composing a custom website design',
  code: 'Clean, well-structured application source code on screen',
  languages: 'The programming languages and frameworks used by the Reagansoft team',
  mobileCore: 'Reagansoft mobile application core running on a smartphone',
  businessWebsite: 'A responsive business website designed and developed by Reagansoft Innovation',
  customSystem: 'Custom business system dashboard and workflow illustration',
  webMobileApps: 'Web and mobile application engineering for Android, iOS and the browser',
  receiptsBilling: 'Receipt and billing automation software for shops, schools and clinics',
  ecommerce: 'Ecommerce storefront development with catalogue and checkout',
  heroProcess: 'The Reagansoft delivery process, from discovery through launch',
  aiAutomation: 'AI automation workflows connecting everyday business tools',
  aiChatbots: 'AI chatbots and virtual assistants supporting customers around the clock',
  branding: 'Branding and visual identity design crafted for digital products',
  cybersecurity: 'Cybersecurity and audit protection for business software',
  digitalBooks: 'Digital books and publications designed and produced by Reagansoft',
  softwareDevelopment: 'Custom software development engineering workspace',
  systemIntegration: 'System integration and mobile money payment architecture',
  videoGames: 'Video game development and interactive 3D worlds',
  cover: 'Reagansoft Innovation studio cover artwork',
  codesBanner: 'Clean application source code reviewed by the Reagansoft engineering team',
  computerPortrait: 'A developer at a workstation in the Reagansoft studio',
  founder: 'Reagansoft founder, CEO and lead developer Reagan Otema',
  ceoPortrait: 'Reagansoft founder and CEO Reagan Otema photographed outdoors',
  team: 'The Reagansoft Innovation team at the Jinja studio',
  teamFieldwork: 'A Reagansoft team member at Mbarara Central Market during a field visit',
  servicesShowcase: 'Reagansoft Innovation software, web, mobile, AI and cloud service overview',
  bike: 'The Reagansoft company motorcycle finished in the company brand colours',
  ceoBike: 'Reagansoft CEO Reagan Otema with the company Yamaha, ready for a client site visit',
  ceoIsrael: 'Reagansoft founder and CEO with a technology friend during a visit to Israel',
  funders: 'Reagansoft funders and partners photographed together with the CEO',
  officeVisitors: 'The Reagansoft director with visiting friends from America at the main office in Jinja',
  founderGraduation:
    'Reagansoft CEO Reagan Otema in graduation gown after earning a Bachelor of Science in Software Development at Brigham Young University in Idaho, USA',
  remoteWork: 'A lamp and laptop arranged for focused remote software development work',
  hireDevelopers: 'A professional team hiring and working with web developers',
  workspace: 'A bright, modern workspace where the engineering team plans and builds software',
  codingHome: 'A developer coding from home on a remote software project',
  everything: 'Everything needed to plan, design and deliver a modern software product',
  developerClassroom: 'Software developers learning and collaborating in a classroom session',
  developerServices: 'A software developer providing professional development services',
  sectors: 'The sectors served by modern software development teams',
  finance: 'The role of IT and software development in the finance sector',
  keyRoles: 'The key roles inside a professional software development team',
  topDevelopers: 'Graphic representing the top developers behind quality software products',
  crossPlatform: 'Software engineered to work perfectly across desktop, tablet and mobile views',
  logoParadise: 'Hotel Paradise on the Nile logo, transparent background',
  logoIganga: 'Iganga School of Nursing and Midwifery logo, transparent background',
  logoSalem: 'Salem Dominion Ministries logo, transparent background',
  logoAltar: 'Altar at the Gates Ministries logo, transparent background',
  logoAltarPhoto: 'Altar at the Gates Ministries identity artwork',
  logoSalemPhoto: 'Salem Dominion Ministries identity artwork',
  logoReagansoft: 'Reagansoft Innovation Limited logo, transparent background',
  logoReagansoftWhite: 'Reagansoft Innovation Limited white logo, transparent background',
  realLogo: 'Reagansoft Innovation Limited official logo',
  realLogoWhite: 'Reagansoft Innovation Limited white signature logo',
  founderAlt: 'Reagansoft founder Reagan Otema portrait',
};

export function media(key: MediaKey): string {
  return asset(MEDIA[key]);
}

export function mediaAlt(key: MediaKey): string {
  return MEDIA_ALT[key];
}

const FULL_FRAME_FILES = new Set<string>([MEDIA.ceoBike, MEDIA.team, MEDIA.ceoIsrael, MEDIA.officeVisitors, MEDIA.bike, MEDIA.customSystem, MEDIA.businessWebsite, MEDIA.webMobileApps, MEDIA.mobileCore, MEDIA.ecommerce, MEDIA.branding, MEDIA.videoGames, MEDIA.digitalBooks, MEDIA.aiAutomation, MEDIA.aiChatbots, MEDIA.cybersecurity, MEDIA.customSystem, MEDIA.administration, MEDIA.systemIntegration, MEDIA.heroProcess, MEDIA.computerPortrait, MEDIA.languages, MEDIA.code, MEDIA.codesBanner, MEDIA.portfolioShowcase, MEDIA.homepageHero, MEDIA.heroArchitecture]);
const CONTAIN_FILES = new Set<string>([
  MEDIA.ceoBike,
  MEDIA.customSystem,
  MEDIA.everything,
  MEDIA.digitalBooks,
  MEDIA.logoParadise,
  MEDIA.logoIganga,
  MEDIA.logoSalem,
  MEDIA.logoAltar,
  MEDIA.logoAltarPhoto,
  MEDIA.logoSalemPhoto,
  MEDIA.logoReagansoft,
  MEDIA.logoReagansoftWhite,
  MEDIA.realLogo,
  MEDIA.realLogoWhite,
  MEDIA.sectors,
  MEDIA.finance,
  MEDIA.keyRoles,
  MEDIA.crossPlatform,
  MEDIA.heroArchitecture,
  MEDIA.mobileCore,
  MEDIA.topDevelopers,
  MEDIA.developerServices,
  MEDIA.ceoIsrael,
  MEDIA.funders,
  MEDIA.code,
  MEDIA.codesBanner,
  MEDIA.team,
]);

export function isFullFrame(file: string): boolean {
  return FULL_FRAME_FILES.has(file.split('/').pop() ?? file);
}

export function frameFit(file: string): 'object-contain' | 'object-cover' {
  return CONTAIN_FILES.has(file.split('/').pop() ?? file) ? 'object-contain' : 'object-cover';
}

export interface StudioSlide {
  image: string;
  alt: string;
  label: string;
  caption: string;
}

function slide(key: MediaKey, label: string, caption: string): StudioSlide {
  return { image: MEDIA[key], alt: MEDIA_ALT[key], label, caption };
}

/**
 * A different reel per page. The old build showed one identical eight-image
 * reel on every route, which made the site feel repetitive; these sets are
 * curated to the subject of each page and never repeat an image within a set.
 */
export const REELS: Record<
  'about' | 'services' | 'service' | 'portfolio' | 'project' | 'pricing' | 'process' | 'contact' | 'faq',
  StudioSlide[]
> = {
  about: [
    slide('ceoPortrait', 'Founder & CEO', 'Reagansoft founder and CEO Reagan Otema.'),
    slide('team', 'The team', 'Reagansoft team members at the Jinja studio.'),
    slide('teamFieldwork', 'On site in Mbarara', 'A Reagansoft team member at Mbarara Central Market.'),
    slide('funders', 'With our funders', 'Reagansoft CEO Reagan Otema with the company’s funders.'),
    slide('founderGraduation', 'The foundation', 'Reagan Otema at his Brigham Young University graduation.'),
    slide('officeVisitors', 'At the Jinja office', 'Reagansoft director with visiting friends at the main office.'),
  ],
  services: [
    slide('servicesShowcase', 'Service range', 'An overview of the digital services Reagansoft offers.'),
    slide('softwareDevelopment', 'Custom engineering', 'Software shaped around the way your organisation works.'),
    slide('businessWebsite', 'Web presence', 'Fast, trustworthy websites built for real enquiries.'),
    slide('webMobileApps', 'Every screen', 'Applications for the browser, Android and iOS.'),
    slide('administration', 'Operations', 'Management systems that bring daily work into one clear view.'),
    slide('aiAutomation', 'Intelligent automation', 'AI workflows that take routine work off your team’s plate.'),
    slide('aiChatbots', 'Always available', 'AI assistants that answer questions and capture leads.'),
    slide('cybersecurity', 'Secure by design', 'Audits, protection and quality checks built into every release.'),
    slide('systemIntegration', 'Connected systems', 'Payments, APIs and data flowing between the tools you use.'),
    slide('receiptsBilling', 'Accurate records', 'Automated receipts, invoicing and daily reports.'),
    slide('branding', 'Brand & identity', 'Visual identities designed for real products and platforms.'),
    slide('developerClassroom', 'Skills & handover', 'Practical training so your team owns the system.'),
    slide('teamFieldwork', 'On-site work', 'A Reagansoft team member at Mbarara Central Market.'),
    slide('remoteWork', 'Focused engineering', 'A focused workspace for software development.'),
  ],
  service: [
    slide('engineering', 'In the build', 'Design, architecture and engineering handled end to end.'),
    slide('softwareDevelopment', 'Custom software', 'Software shaped around the way your organisation works.'),
    slide('sectors', 'Across sectors', 'The same discipline applied to schools, shops, clinics and offices.'),
    slide('webMobileApps', 'Every screen', 'One product prepared for the browser, Android and iOS.'),
  ],
  portfolio: [
    slide('ecommerce', 'The outcome', 'Commerce systems designed around real customers and payments.'),
    slide('codesBanner', 'The build', 'Clean, maintainable work that teams can take ownership of.'),
    slide('videoGames', 'Interactive work', 'Playable worlds and engaging product experiences.'),
    slide('crossPlatform', 'The reach', 'Products that look right and work well on every screen.'),
  ],
  project: [
    slide('ceoBike', 'On site', 'We go to the client, see the workflow and install where it is used.'),
    slide('codesBanner', 'The build', 'Clean, maintainable work that teams can take ownership of.'),
    slide('ecommerce', 'The outcome', 'Commerce systems designed around real customers and payments.'),
    slide('crossPlatform', 'The reach', 'Products that look right and work well on every screen.'),
  ],
  pricing: [
    slide('softwareDevelopment', 'Clear estimates', 'Costs explained by project type, scope and market.'),
    slide('everything', 'What is included', 'Discovery, design, engineering, launch support and handover.'),
    slide('receiptsBilling', 'Honest billing', 'A written quote and payments tied to accepted milestones.'),
    slide('administration', 'Long-term value', 'Systems that keep saving time long after the first release.'),
  ],
  process: [
    slide('keyRoles', 'The right people', 'A named lead, designers and engineers across the whole build.'),
    slide('languages', 'Proven tools', 'A practical stack chosen for reliability and handover.'),
    slide('heroProcess', 'Visible delivery', 'Weekly increments, demos and a calm, supervised launch.'),
    slide('systemIntegration', 'Connected systems', 'Payments, data and operations integrated into one clean flow.'),
  ],
  contact: [
    slide('cover', 'Start here', 'A conversation about your operation, not a sales script.'),
    slide('team', 'Meet the team', 'The people who scope, build and support your project.'),
    slide('officeVisitors', 'Visit the studio', 'Come and see the team and workspace before you commit.'),
    slide('ceoBike', 'We come to you', 'Client visits and site work across Jinja and beyond.'),
    slide('funders', 'With our funders', 'Reagansoft CEO Reagan Otema with the company’s funders.'),
  ],
  faq: [
    slide('customSystem', 'Straight answers', 'Clear scope, clear pricing and a named owner.'),
    slide('systemIntegration', 'Finance & payments', 'Billing, records and payment flows built into the system.'),
    slide('mobileCore', 'Any device', 'One product for the browser, Android and iOS.'),
    slide('design', 'Designed first', 'Interfaces mapped to real workflows before code begins.'),
  ],
};

/** Kept as a convenient default for callers that do not need a curated set. */
export const STUDIO_REEL: StudioSlide[] = REELS.about;

/**
 * Unique cover art for each service line.
 */
const SERVICE_ART: Record<string, MediaKey> = {
  'custom-software-systems-development': 'softwareDevelopment',
  'website-design-and-development': 'businessWebsite',
  'mobile-application-development': 'webMobileApps',
  'school-management-systems': 'administration',
  'hospital-management-systems': 'customSystem',
  'hotel-management-systems': 'systemIntegration',
  'business-erp-and-automation': 'receiptsBilling',
  'church-management-platforms': 'branding',
  'artificial-intelligence-software-and-automation': 'aiAutomation',
  'cybersecurity-solutions': 'cybersecurity',
  'lost-phone-tracking-solutions': 'mobileCore',
  'developer-training-and-software-development-education': 'developerClassroom',
  'custom-software-development': 'softwareDevelopment',
  'web-and-ecommerce-platforms': 'ecommerce',
  'mobile-app-development': 'webMobileApps',
  'business-systems': 'customSystem',
  'chat-automation': 'aiAutomation',
  'business-website': 'businessWebsite',
  'web-mobile-apps': 'webMobileApps',
  'receipt-billing': 'receiptsBilling',
  'cybersecurity': 'cybersecurity',
  'system-integration': 'systemIntegration',
  'branding': 'branding',
  'software-dev': 'softwareDevelopment',
  'custom-solutions': 'customSystem',
  'ecommerce': 'ecommerce',
  'maintenance': 'workspace',
  'video-games': 'videoGames',
  'digital-books': 'digitalBooks',
  'ai-automation-and-autonomous-agents': 'aiAutomation',
  'business-robotics-engineering': 'technology',
  'ai-chatbots-and-virtual-assistants': 'aiChatbots',
  'machine-learning-and-predictive-analytics': 'systemIntegration',
  'cloud-ai-and-digital-transformation': 'businessWebsite',
  'software-security-and-quality-assurance': 'cybersecurity',
  'game-development': 'videoGames',
  'developer-training': 'digitalBooks',
};

const SERVICE_ART_FALLBACK: MediaKey[] = [
  'topDevelopers',
  'developerServices',
  'workspace',
  'remoteWork',
  'hireDevelopers',
  'languages',
  'mobileCore',
  'businessWebsite',
  'ecommerce',
  'receiptsBilling',
  'heroProcess',
  'customSystem',
  'sectors',
  'softwareDevelopment',
];

export interface CapabilityTile {
  key: MediaKey;
  label: string;
  title: string;
  to: string;
}

export const CAPABILITY_GALLERY: CapabilityTile[] = [
  { key: 'businessWebsite', label: 'Web', title: 'Business websites', to: '/services/website-design-and-development' },
  { key: 'customSystem', label: 'Systems', title: 'Custom business systems', to: '/services/custom-software-systems-development' },
  { key: 'webMobileApps', label: 'Apps', title: 'Mobile applications', to: '/services/mobile-application-development' },
  { key: 'administration', label: 'Operations', title: 'School & hospital systems', to: '/services/school-management-systems' },
  { key: 'aiAutomation', label: 'Automation', title: 'AI & workflow automation', to: '/services/artificial-intelligence-software-and-automation' },
  { key: 'aiChatbots', label: 'Assistants', title: 'AI chat assistants', to: '/services/artificial-intelligence-software-and-automation' },
  { key: 'receiptsBilling', label: 'Billing', title: 'ERP & billing automation', to: '/services/business-erp-and-automation' },
  { key: 'ecommerce', label: 'Commerce', title: 'Ecommerce platforms', to: '/services/website-design-and-development' },
  { key: 'softwareDevelopment', label: 'Engineering', title: 'Custom software', to: '/services/custom-software-systems-development' },
  { key: 'systemIntegration', label: 'Integration', title: 'Hotel & payment integration', to: '/services/hotel-management-systems' },
  { key: 'cybersecurity', label: 'Security', title: 'Cybersecurity solutions', to: '/services/cybersecurity-solutions' },
  { key: 'branding', label: 'Identity', title: 'Church & ministry platforms', to: '/services/church-management-platforms' },
  { key: 'digitalBooks', label: 'Learning', title: 'Developer training', to: '/services/developer-training-and-software-development-education' },
];

export function serviceMedia(slug = '', icon = ''): string {
  const key = SERVICE_ART[slug] ?? SERVICE_ART_FALLBACK[Math.abs(hash(`${slug}${icon}`)) % SERVICE_ART_FALLBACK.length];
  return media(key);
}

function hash(value: string): number {
  let result = 0;
  for (let index = 0; index < value.length; index += 1) {
    result = (result << 5) - result + value.charCodeAt(index);
    result |= 0;
  }
  return result;
}

/** The hero opens with the newest cinematic artwork, then rotates by subject. */
export const HERO_SLIDES: MediaKey[] = [
  'heroArchitecture',
  'codesBanner',
  'webMobileApps',
  'aiChatbots',
  'systemIntegration',
  'homepageHero',
  'ceoBike',
];

export interface ProofCard {
  image: MediaKey;
  portrait?: boolean;
  contain?: boolean;
  overline: string;
  caption: string;
  title: string;
  body: string;
  proof: string;
  to: string;
  link: string;
}

export const PROOF_CARDS: Record<string, ProofCard> = {
  founderPortrait: {
    image: 'founder',
    portrait: true,
    overline: 'Founder · Reagansoft Innovation',
    caption: 'Reagan Otema, founder',
    title: 'A founder who still writes the code.',
    body: 'The person who scopes your project is the person who answers when you call. No account layer, no translated requirements, no mystery about who is responsible.',
    proof: 'Direct access · Real ownership',
    to: '/about',
    link: 'Our story',
  },
  graduation: {
    image: 'founderGraduation',
    overline: 'Founder & engineer',
    caption: 'CEO Reagan Otema at his Brigham Young University graduation',
    title: 'The technical foundation is real.',
    body: 'Reagan studied software development at Brigham Young University in Idaho, USA, and still works close to the code. That training shapes how we design systems, review decisions and explain the work in plain language.',
    proof: 'BSc Software Development / BYU in Idaho, USA',
    to: '/about',
    link: 'Our story',
  },
  visitors: {
    image: 'officeVisitors',
    overline: 'Visiting our Jinja studio',
    caption: 'The director with Aliyah and Joy',
    title: 'Visitors meet the people doing the work.',
    body: 'Guests sit with the designers, developers and project leads who build the system. Questions are answered in the room, decisions are made together, and the team you meet is the team that stays with the project.',
    proof: 'Open studio / Direct conversations',
    to: '/contact',
    link: 'Plan a visit',
  },
  director: {
    image: 'ceoIsrael',
    overline: 'Learning beyond borders',
    caption: 'The director with a technology partner',
    title: 'Global thinking, local delivery.',
    body: 'We keep learning from technology partners around the world and bring that thinking back to the studios and organisations we serve in Uganda.',
    proof: 'World-class practice · Local context',
    to: '/about',
    link: 'How we work',
  },
  team: {
    image: 'team',
    overline: 'One senior studio team',
    caption: 'The Reagansoft team in Jinja',
    title: 'One team from first call to final handover.',
    body: 'Design, engineering, deployment and support stay with the same people, so context is never lost between stages and no one has to start from scratch.',
    proof: 'Stable team · Long-term support',
    to: '/about',
    link: 'Meet the studio',
  },
  funders: {
    image: 'funders',
    overline: 'Backed for the long run',
    caption: 'Funders with the CEO',
    title: 'Built to be here after launch.',
    body: 'Our partners invest in durable local engineering, not one-off projects. That backing lets us keep standards high and relationships long term.',
    proof: 'Long-term backing · Local investment',
    to: '/about',
    link: 'Our partners',
  },
  workshop: {
    image: 'developerClassroom',
    overline: 'Training included',
    caption: 'A hands-on developer workshop',
    title: 'Your team is trained, not just handed a login.',
    body: 'Every delivery includes practical sessions, written guides and a walkthrough your team can revisit. The system should make sense to the people who use it.',
    proof: 'Training · Documentation · Confidence',
    to: '/process',
    link: 'See the process',
  },
  studio: {
    image: 'workspace',
    overline: 'Inside the studio',
    caption: 'Where the work gets done',
    title: 'A real workspace behind every release.',
    body: 'Our Jinja studio is where designs are reviewed, code is paired on and launches are checked. You are welcome to see it before you commit.',
    proof: 'Visible process · Open studio',
    to: '/contact',
    link: 'Visit the studio',
  },
  onSite: {
    image: 'ceoBike',
    contain: true,
    overline: 'On the road with the CEO',
    caption: 'Reagan and the company Yamaha',
    title: 'We come to you, not just to meetings.',
    body: 'Our team is willing to reach our clients wherever they are. If a system needs installing, a team needs training, or something needs fixing on site, we get on the bike and go. We would rather stand in your shop, school or office and see how the work really happens than guess from a video call.',
    proof: 'We travel to you · Install · Train · Support',
    to: '/contact',
    link: 'Talk to us',
  },
  portrait: {
    image: 'computerPortrait',
    overline: 'At the workstation',
    caption: 'Engineering in the studio',
    title: 'Senior people doing the actual work.',
    body: 'You meet the developers who design, build and maintain your system. That continuity is the difference between a project and a partner.',
    proof: 'Hands-on · Accountable',
    to: '/services',
    link: 'Explore services',
  },
};

const PROOF_BY_ROUTE: Record<string, [keyof typeof PROOF_CARDS, keyof typeof PROOF_CARDS]> = {
  '/': ['onSite', 'founderPortrait'],
  '/about': ['founderPortrait', 'director'],
  '/services': ['funders', 'workshop'],
  '/portfolio': ['onSite', 'founderPortrait'],
  '/pricing': ['portrait', 'funders'],
  '/process': ['workshop', 'team'],
  '/contact': ['studio', 'onSite'],
  '/faq': ['portrait', 'studio'],
};

export function proofForPath(pathname: string): ProofCard[] {
  if (pathname.startsWith('/services/')) return ['graduation', 'visitors'].map((key) => PROOF_CARDS[key]);
  if (pathname.startsWith('/portfolio/')) return ['onSite', 'team'].map((key) => PROOF_CARDS[key]);
  const keys = PROOF_BY_ROUTE[pathname.replace(/\/$/, '') || '/'];
  return keys ? keys.map((key) => PROOF_CARDS[key]) : [];
}

export interface ClientIdentity {
  host: string;
  name: string;
  logo: MediaKey;
  surface: 'light' | 'dark';
  glow: string;
  group: string;
}

export const CLIENT_IDENTITIES: ClientIdentity[] = [
  {
    host: 'hotelparadiseonthenile.info',
    name: 'Hotel Paradise on the Nile',
    logo: 'logoParadise',
    surface: 'dark',
    glow: '#e8ae2e',
    group: 'Hospitality',
  },
  {
    host: 'igangaschoolofnursingandmidwifery.ac.ug',
    name: 'Iganga School of Nursing and Midwifery',
    logo: 'logoIganga',
    surface: 'light',
    glow: '#f5c451',
    group: 'Education',
  },
  {
    host: 'salemdominionministries.com',
    name: 'Salem Dominion Ministries',
    logo: 'logoSalem',
    surface: 'dark',
    glow: '#c084fc',
    group: 'Ministries',
  },
  {
    host: 'altaratthegatesministries.org',
    name: 'Altar at the Gates Ministries',
    logo: 'logoAltar',
    surface: 'light',
    glow: '#4fb6ff',
    group: 'Ministries',
  },
  {
    host: 'reagansoftinnovation.com',
    name: 'Reagansoft Innovation Limited',
    logo: 'logoReagansoft',
    surface: 'light',
    glow: '#4fb6ff',
    group: 'Our platform',
  },
];

export function clientForUrl(url?: string | null): ClientIdentity | null {
  if (!url) return null;
  let host = '';
  try {
    host = new URL(url).hostname.toLowerCase().replace(/^www\./, '');
  } catch {
    host = url.toLowerCase().replace(/^https?:\/\//, '').replace(/^www\./, '').split('/')[0];
  }
  return CLIENT_IDENTITIES.find((item) => host === item.host || host.endsWith(`.${item.host}`)) ?? null;
}

export interface GroupedProject {
  key: string;
  label: string;
  projects: Array<{ id: number; identity: ClientIdentity | null }>;
}

const GROUP_LABELS: Record<string, string> = {
  hospitality: 'Hospitality & tourism',
  education: 'Schools & training',
  ministry: 'Ministries & community',
  systems: 'Business systems & platforms',
  agriculture: 'Agriculture & suppliers',
  commerce: 'Commerce & retail',
  health: 'Health & clinics',
  other: 'Delivered work',
};

export function projectGroupKey(project: {
  cover_art?: string | null;
  service_slug?: string | null;
  website_url?: string | null;
}): string {
  const identity = clientForUrl(project.website_url);
  if (identity) return identity.group.toLowerCase();
  const key = (project.cover_art ?? project.service_slug ?? 'other').toLowerCase();
  if (key in GROUP_LABELS) return key;
  return 'other';
}

export function projectGroupLabel(key: string): string {
  return GROUP_LABELS[key] ?? 'Delivered work';
}

