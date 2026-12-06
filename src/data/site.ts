// SINGLE SOURCE OF TRUTH for all business details.
// ⚠️ phone and abn are TEMPORARY placeholders — replace when the client confirms.

export const site = {
  name: 'DR Garage',
  tagline: 'Opening Doors. Building Trust.',
  url: 'https://dr-garage.netlify.app',

  phone: {
    display: '0412 345 678',
    href: 'tel:+61412345678',
    international: '+61 412 345 678',
  },
  email: 'Drgarage7@gmail.com',
  abn: '123456789', // TEMPORARY

  city: 'Adelaide',
  region: 'South Australia',
  regionCode: 'SA',
  country: 'AU',

  hours: {
    summary: 'Mon–Sat 8:00am – 6:00pm',
    closed: 'Closed Sunday',
    days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
    opens: '08:00',
    closes: '18:00',
  },

  emergency: {
    available: true,
    summary: '24/7 emergency service (Mon–Sat)',
    short: '24/7 Emergency (Mon–Sat)',
  },

  serviceArea: 'All of Metropolitan Adelaide',

  promise: [
    "We never recommend repairs you don't need.",
    'We explain the problem before starting the work.',
    'We provide clear pricing upfront.',
    'We treat your home with respect.',
    'We stand behind our work.',
  ],
} as const;

export type Site = typeof site;
