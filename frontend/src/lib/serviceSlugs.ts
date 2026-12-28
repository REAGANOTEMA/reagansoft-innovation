export const SERVICE_DB_SLUG: Record<string, string> = {
  'custom-software-systems-development': 'software-dev',
  'custom-software-development': 'software-dev',
  'software-application-development': 'software-dev',
  'software-engineering': 'software-dev',
  'website-design-and-development': 'business-website',
  'web-development': 'business-website',
  'mobile-application-development': 'web-mobile-apps',
  'mobile-app-development': 'web-mobile-apps',
  'web-and-mobile-app-development': 'web-mobile-apps',
  'school-management-systems': 'business-systems',
  'hospital-management-systems': 'business-systems',
  'hotel-management-systems': 'business-systems',
  'business-erp-and-automation': 'business-systems',
  'erp-and-automation': 'business-systems',
  'erp-systems': 'business-systems',
  'church-management-platforms': 'business-systems',
  'artificial-intelligence-software-and-automation': 'chat-automation',
  'software-and-automation': 'chat-automation',
  'ai-software-and-automation': 'chat-automation',
  'ai-automation-and-autonomous-agents': 'chat-automation',
  'ai-chatbots-and-virtual-assistants': 'chat-automation',
  'web-and-ecommerce-platforms': 'ecommerce',
  'machine-learning-and-predictive-analytics': 'custom-solutions',
  'cloud-ai-and-digital-transformation': 'custom-solutions',
  'business-robotics-engineering': 'custom-solutions',
  'lost-phone-tracking-solutions': 'custom-solutions',
  'developer-training': 'custom-solutions',
  'developer-training-and-software-development-education': 'custom-solutions',
  'software-security-and-quality-assurance': 'cybersecurity',
  'cybersecurity-solutions': 'cybersecurity',
  'game-development': 'video-games',
};

export function canonicalServiceSlug(slug: string): string {
  const key = slug.trim().toLowerCase();
  return SERVICE_DB_SLUG[key] ?? key;
}
