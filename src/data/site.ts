// SINGLE SOURCE OF TRUTH for all business details.
// ⚠️ PRE-LAUNCH: phone and abn are placeholders. Replace them, then flip the flags below.

export const site = {
  name: 'DR Garage',
  tagline: 'Opening Doors. Building Trust.',
  url: 'https://dr-garage.netlify.app',

  // Pre-launch safety switches (see README "Pre-launch checklist").
  // launched: false  -> every page outputs <meta name="robots" content="noindex, nofollow">
  //                     so the preview site never gets indexed. Set to true on launch day,
  //                     once the real domain, phone number and ABN are in place.
  launched: false,
  // abnConfirmed: false -> the ABN is hidden everywhere (footer, privacy page, trust bar)
  //                        and left out of the JSON-LD. Set to true once `abn` is the
  //                        client's real, verified ABN.
  abnConfirmed: false,

  // PLACEHOLDER: 0491 570 156 is an ACMA number reserved for fictitious use (it can never
  // reach a real person). Replace all three values with the client's real number.
  phone: {
    display: '0491 570 156',
    href: 'tel:+61491570156',
    international: '+61 491 570 156',
  },
  email: 'Drgarage7@gmail.com',
  abn: '123456789', // PLACEHOLDER: only shown once abnConfirmed is true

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
    badge: '24/7 Emergency Service · Mon–Sat', // home hero badge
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
