// Service pages data. Each entry generates /services/[slug].
// CONTENT OWNER: copywriter agent. STRUCTURE: do not change field names.

export interface Service {
  slug: string;
  title: string;            // e.g. "Garage Door Spring Replacement"
  shortTitle: string;       // e.g. "Spring Replacement" (cards / nav)
  icon: 'door' | 'spring' | 'cable' | 'motor' | 'remote' | 'service' | 'emergency';
  excerpt: string;          // 1–2 sentences for cards
  metaTitle: string;        // <= 60 chars, includes "Adelaide"
  metaDescription: string;  // <= 155 chars
  heroLead: string;         // 1 paragraph under the H1
  intro: string[];          // paragraphs
  signs: string[];          // "Signs you need this" bullets
  included: string[];       // "What's included" bullets
  process: { title: string; text: string }[]; // 3–4 steps
  faqs: { q: string; a: string }[];           // 2–3 service-specific FAQs
  image: string;            // placeholder path under /images/
}

export const services: Service[] = [];
