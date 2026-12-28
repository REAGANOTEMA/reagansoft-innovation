-- Reagansoft public service catalogue compatibility.
-- Safe to run more than once. Existing service rows and prices are never updated.
-- Adds only two published catalogue entries missing from the supplied database dump.

INSERT INTO services
  (name, slug, description, price_min, price_max, currency, pricing_type, price_note, features, delivery_days, icon, status, sort_order)
SELECT
  'Lost Phone Tracking Solutions',
  'lost-phone-tracking-solutions',
  'Responsible mobile device tracking and remote security tools for individuals, families and organisations that need to locate or protect a lost phone. Tracking is configured only for devices owned by the requester or explicitly authorised for management.',
  0.00, NULL, 'UGX', 'contact_for_quote',
  'Scoped around authorised device setup, platform tooling and recovery requirements',
  'Approved device tracking setup for Android and iOS\nRemote lock, device marking and recovery guidance\nAccount security review after a device loss\nOrganisation device register and authorised management policies\nPrivacy-first consent and ownership safeguards\nStaff guidance and recovery documentation',
  NULL, 'smartphone', 'active', 15
WHERE NOT EXISTS (
  SELECT 1 FROM services WHERE slug = 'lost-phone-tracking-solutions'
);

INSERT INTO services
  (name, slug, description, price_min, price_max, currency, pricing_type, price_note, features, delivery_days, icon, status, sort_order)
SELECT
  'Developer Training and Software Development Education',
  'developer-training-and-software-development-education',
  'Hands-on training and mentoring that give teams the confidence to use, maintain and extend the software they work with. Workshops cover modern web development, databases, secure coding, AI tools and practical engineering habits.',
  1000000.00, NULL, 'UGX', 'starting_from',
  'Workshops and mentoring, tailored to group size and goals',
  'Hands-on end user and administrator workshops\nModern web, database and software engineering practice\nSecure coding, code review and testing habits\nPractical AI tools for business and development teams\nCustom learning plans, documentation and recorded walkthroughs\nFollow-up mentoring and certificates of participation',
  NULL, 'book-open', 'active', 16
WHERE NOT EXISTS (
  SELECT 1 FROM services WHERE slug = 'developer-training-and-software-development-education'
);
