import type { Service } from '../lib/types';
import { SERVICE_CATALOGUE, catalogueServiceBySlug, type CatalogueService } from './serviceCatalogue';
import { canonicalServiceSlug } from '../lib/serviceSlugs';

/**
 * Snapshot of the active services table, used only when the live API is
 * unreachable so service pages and navigation never collapse into error
 * screens. When the API responds, live database rows always win.
 */

const USD_RATE = 3800;

function compact(amount: number): string {
  const abs = Math.abs(amount);
  if (abs >= 1_000_000) return (amount / 1_000_000).toFixed(1).replace(/\.0$/, '') + 'M';
  if (abs >= 1_000) return (amount / 1_000).toFixed(1).replace(/\.0$/, '') + 'K';
  return String(Math.round(amount));
}

function usd(amount: number): string {
  return Math.round(amount / USD_RATE).toLocaleString('en-US');
}

function full(amount: number, currency: string): string {
  return `${currency} ${Math.round(amount).toLocaleString('en-US')}`;
}

function priceShort(pricingType: Service['pricing_type'], min: number, max: number | null, currency: string): string {
  if (pricingType === 'contact_for_quote') return 'Contact for a quote';
  if (pricingType === 'range') {
    return max !== null && max > min
      ? `${currency} ${compact(min)} - ${compact(max)} (approx. $${usd(min)} - $${usd(max)})`
      : `${currency} ${compact(min)} (approx. $${usd(min)})`;
  }
  return `From ${currency} ${compact(min)} (approx. $${usd(min)})`;
}

function priceDisplay(pricingType: Service['pricing_type'], min: number, max: number | null, currency: string): string {
  if (pricingType === 'contact_for_quote') return 'Contact for a quote';
  if (pricingType === 'range') {
    return max !== null && max > min
      ? `${full(min, currency)} - ${full(max, currency)} (approx. $${usd(min)} - $${usd(max)})`
      : `${full(min, currency)} (approx. $${usd(min)})`;
  }
  return `From ${full(min, currency)} (approx. $${usd(min)})`;
}

type Seed = [
  id: number,
  name: string,
  slug: string,
  description: string,
  priceMin: number,
  priceMax: number | null,
  pricingType: Service['pricing_type'],
  priceNote: string,
  features: string[],
  deliveryDays: number | null,
  icon: string,
];

const SEED: Seed[] = [
  [1, 'Business Website Development', 'business-website', 'A professional, responsive company website with clear structure, contact integration, SEO foundations and a design that represents your brand.', 750000, 12000000, 'range', 'Professional company websites - From 750,000 UGX + 75% deposit', ['Custom responsive design for mobile, tablet and desktop', 'Contact & enquiry form', 'WhatsApp and phone integration', 'Search engine friendly structure', 'Google Map & business details', 'Training on how to manage content'], 14, 'globe'],
  [2, 'Ecommerce Development', 'ecommerce', 'Online stores with product catalogues, order management and a payment architecture ready for mobile money and bank integration.', 1200000, 55000000, 'range', 'Mobile apps for iOS/Android - From 3,000,000 UGX + 75% deposit', ['Product catalogue and categories', 'Shopping cart and checkout', 'Order management dashboard', 'Mobile money and bank payment ready architecture', 'Inventory management', 'Delivery and order tracking'], 90, 'cart'],
  [3, 'Custom Business Systems', 'business-systems', 'Management systems built for schools, hospitals, NGOs, government offices and companies, with client portals, dashboards, workflow automation and database driven tools around your real business processes.', 2500000, 55000000, 'range', 'Custom business systems - From 2,500,000 UGX + 75% deposit', ['Role based user access', 'Online fees, payments & mobile money', 'Dashboards and reports', 'Workflow automation', 'SMS notifications', 'User training and handover'], 90, 'cpu'],
  [4, 'Software Development', 'software-dev', 'Custom web applications and internal business systems built with modern PHP/MySQL technology, secure by default and tailored to you.', 1500000, 45000000, 'range', 'School management systems - From 1,500,000 UGX + 75% deposit', ['Requirements analysis', 'Custom database design', 'Secure authentication', 'Administration panels', 'API and integration ready', 'Deployment and support'], 30, 'code-s'],
  [5, 'Web & Mobile App Development', 'web-mobile-apps', 'Business apps built to work as a website, an Android app and an iOS app, prepared, tested and published to the Apple App Store and Google Play.', 2000000, 45000000, 'starting_from', 'Hotel management systems - From 2,000,000 UGX + 75% deposit', ['Web, Android & iOS builds', 'App Store & Google Play publication', 'Push and SMS notifications', 'Mobile money & bank payments', 'Dashboards and admin panels', 'Testing across devices'], 30, 'mobile'],
  [6, 'Receipt & Billing Automation', 'receipt-billing', 'Automatic receipt and invoice generation, so every sale prints or sends a professional receipt instantly, with totals, mobile money references and daily reports.', 2500000, 55000000, 'range', 'Business ERP & automation - From 2,500,000 UGX + 75% deposit', ['Automatic receipt printing and sending', 'Invoice generation and numbering', 'Mobile money reference capture', 'Daily cash & sales totals', 'Shop, school and clinic billing', 'Report formats for daily and monthly use'], 90, 'receipt'],
  [7, 'Custom Digital Solutions', 'custom-solutions', 'A specific business problem that does not fit a ready made package? We design and build the right digital solution for it.', 0, null, 'contact_for_quote', 'Contact for a quote', ['Consultation and scoping', 'Feasibility recommendation', 'Bespoke design and build', 'Testing and quality assurance', 'Deployment', 'Ongoing support'], 21, 'layers'],
  [8, 'Graphic & Branding Design', 'branding', 'Logos, brand guidelines, business cards, posters and digital design that give your company a consistent and professional identity.', 350000, null, 'starting_from', 'Identity & brand systems', ['Logo design options', 'Brand colour and typography', 'Business cards and letterheads', 'Social media graphics', 'Print ready file delivery', 'Usage guideline document'], 7, 'palette'],
  [9, 'Website Maintenance', 'maintenance', 'Security updates, backups, content changes and technical support so your website stays fast, safe and up to date.', 180000, null, 'starting_from', 'Care plans & support', ['Monthly security checks', 'Regular backups', 'Content and image updates', 'Performance monitoring', 'Priority technical support', 'Uptime reporting'], 1, 'shield'],
  [10, 'Video Game Development', 'video-games', 'Custom video games and interactive media for mobile, web and PC, covering game design, graphics, scoring, levels and store ready builds.', 14000000, null, 'starting_from', 'Playable game builds', ['Game design and story development', '2D and 3D game graphics', 'Mobile, web and PC builds', 'Levels, scores and progress saving', 'Multiplayer and leaderboards', 'Testing and store publication support'], 45, 'gamepad'],
  [11, 'Digital Books & Publications', 'digital-books', 'Professional layout and cover design, editing and ebook formats so your books look great in print and on Kindle, tablets and phones.', 1200000, null, 'starting_from', 'Print & ebook production', ['Book layout and cover design', 'Ebook formats for common readers', 'Print ready file delivery', 'Editing and proofreading', 'Tables, charts and diagrams', 'Professional illustration support'], 14, 'book'],
  [12, 'Chatbots & Smart Automation', 'chat-automation', 'Business chatbots and smart automation that answer customer questions, capture leads and handle routine tasks automatically, day and night.', 6000000, 16000000, 'range', 'Conversational automation', ['Business chatbot built into your site', 'Automated replies and FAQs', 'Lead capture and handover', 'Workflow automation', 'SMS and WhatsApp integration', 'Training and handover'], 21, 'chat'],
  [13, 'System Integration & Payments', 'system-integration', 'Connecting your systems, websites and apps: mobile money and bank payment links, SMS services, APIs and data exchange between the tools you already use.', 4000000, 18000000, 'range', 'APIs, payments & data links', ['Mobile money & bank payment links', 'SMS notification services', 'API connections between systems', 'Data import and export', 'System to system linking', 'Testing and security review'], 14, 'link'],
  [14, 'Cybersecurity & Audits', 'cybersecurity', 'Security audits, vulnerability fixes, backups and data protection so your website and systems stay safe from attacks and data loss.', 1400000, null, 'starting_from', 'Audits & hardening', ['Full security audit of your systems', 'Vulnerability and patch fixes', 'Backup and recovery setup', 'User access and permission review', 'Threat and activity monitoring', 'Security handover guide'], 7, 'lock'],
  [59, 'Lost Phone Tracking Solutions', 'lost-phone-tracking-solutions', 'Responsible mobile device tracking and remote security tools for individuals, families and organisations that need to locate or protect a lost phone. Tracking is configured only for devices owned by the requester or explicitly authorised for management.', 0, null, 'contact_for_quote', 'Scoped around authorised device setup, platform tooling and recovery requirements', ['Approved device tracking setup for Android and iOS', 'Remote lock, device marking and recovery guidance', 'Account security review after a device loss', 'Organisation device register and authorised management policies', 'Privacy-first consent and ownership safeguards', 'Staff guidance and recovery documentation'], null, 'smartphone'],
  [60, 'Developer Training and Software Development Education', 'developer-training-and-software-development-education', 'Hands-on training and mentoring that give teams the confidence to use, maintain and extend the software they work with. Workshops cover modern web development, databases, secure coding, AI tools and practical engineering habits.', 1000000, null, 'starting_from', 'Workshops and mentoring, tailored to group size and goals', ['Hands-on end user and administrator workshops', 'Modern web, database and software engineering practice', 'Secure coding, code review and testing habits', 'Practical AI tools for business and development teams', 'Custom learning plans, documentation and recorded walkthroughs', 'Follow-up mentoring and certificates of participation'], null, 'book-open'],
];

export const FALLBACK_SERVICES: Service[] = SEED.map(([id, name, slug, description, priceMin, priceMax, pricingType, priceNote, features, deliveryDays, icon]) => ({
  id,
  name,
  slug,
  description,
  price_min: priceMin,
  price_max: priceMax,
  currency: 'UGX',
  pricing_type: pricingType,
  price_note: priceNote,
  price_display: priceDisplay(pricingType, priceMin, priceMax, 'UGX'),
  price_short: priceShort(pricingType, priceMin, priceMax, 'UGX'),
  features,
  delivery_days: deliveryDays,
  icon,
}));

/**
 * Marketing slugs whose wording describes a catalogue service but which share
 * a broader database slug. Without this map those hero/capability links have
 * no catalogue entry and previously fell through to the error screen.
 */
const MARKETING_CATALOGUE_ALIAS: Record<string, string> = {
  'web-and-ecommerce-platforms': 'website-design-and-development',
  'ai-chatbots-and-virtual-assistants': 'artificial-intelligence-software-and-automation',
  'ai-automation-and-autonomous-agents': 'artificial-intelligence-software-and-automation',
  'machine-learning-and-predictive-analytics': 'artificial-intelligence-software-and-automation',
  'cloud-ai-and-digital-transformation': 'artificial-intelligence-software-and-automation',
  'business-robotics-engineering': 'custom-software-systems-development',
  'software-security-and-quality-assurance': 'cybersecurity-solutions',
  'developer-training': 'developer-training-and-software-development-education',
};

export function catalogueForSlug(slug: string): CatalogueService | undefined {
  const key = slug.trim().toLowerCase();
  const direct = catalogueServiceBySlug(key);
  if (direct) return direct;
  const alias = MARKETING_CATALOGUE_ALIAS[key];
  return alias ? catalogueServiceBySlug(alias) : undefined;
}

export function catalogueToService(catalogue: CatalogueService): Service {
  return {
    id: 0,
    name: catalogue.name,
    slug: catalogue.slug,
    description: `${catalogue.intro} ${catalogue.description.join(' ')}`,
    price_min: 0,
    price_max: null,
    currency: 'UGX',
    pricing_type: catalogue.priceLabel === 'Contact for a quote' ? 'contact_for_quote' : 'starting_from',
    price_note: catalogue.priceNote,
    price_display: catalogue.priceLabel,
    price_short: catalogue.priceLabel,
    features: catalogue.capabilities,
    delivery_days: null,
    icon: catalogue.icon,
  };
}

export function fallbackServiceBySlug(slug: string): Service | undefined {
  const key = slug.trim().toLowerCase();
  const canonical = canonicalServiceSlug(key);
  return (
    FALLBACK_SERVICES.find((item) => item.slug === key) ??
    FALLBACK_SERVICES.find((item) => item.slug === canonical)
  );
}

/** Known slugs that should always resolve to a rendered service page. */
export function isKnownServiceSlug(slug: string): boolean {
  const key = slug.trim().toLowerCase();
  return Boolean(
    catalogueForSlug(key) ||
      fallbackServiceBySlug(key) ||
      SERVICE_CATALOGUE.some((item) => item.slug === key),
  );
}
