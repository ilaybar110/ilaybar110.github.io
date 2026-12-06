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

export const services: Service[] = [
  // 1. Garage Door Repairs
  {
    slug: 'garage-door-repairs',
    title: 'Garage Door Repairs',
    shortTitle: 'Garage Door Repairs',
    icon: 'door',
    excerpt:
      'Expert repairs for roller, sectional and tilt doors across Adelaide. We find the real fault, explain it clearly and fix it properly.',
    metaTitle: 'Garage Door Repair Services Adelaide | DR Garage',
    metaDescription:
      'Garage door repairs across Adelaide for roller, sectional and tilt doors. Clear quote before any work and same-day service where available. Call today.',
    heroLead:
      'A garage door that sticks, jams or refuses to move is more than an inconvenience. It affects the security of your home and your daily routine. DR Garage repairs roller, sectional and tilt doors across metropolitan Adelaide, with a clear diagnosis and an upfront quote before any work begins.',
    intro: [
      'Garage doors are heavy, hard-working systems with springs, cables, rollers, tracks and a motor all working together. When one part wears or fails, the whole door can start to struggle. Our technicians inspect the complete system so we fix the cause of the problem, not just the symptom.',
      'We never recommend repairs you don’t need. Once we’ve found the fault, we explain what has gone wrong, what it will take to fix and what it will cost, so you can decide with confidence. If you go ahead with the quoted repair, the call-out fee is waived.',
      'Most standard repairs take between 30 and 90 minutes, and we aim to complete the job in a single visit wherever parts allow. We treat your home with respect, clean up after ourselves and stand behind the work we do.',
    ],
    signs: [
      'The door won’t open or close, or stops partway',
      'Grinding, scraping or banging noises during operation',
      'The door moves unevenly or sits crooked when closed',
      'Panels are dented, misaligned or catching on the frame',
      'The door reverses on its own or won’t stay shut',
      'Gaps at the bottom letting in light, dust or water',
    ],
    included: [
      'Full inspection of the door, springs, cables, rollers, tracks and motor',
      'A plain-English explanation of the fault and your options',
      'A clear, upfront quote before any work begins',
      'Repair or replacement of only the parts that genuinely need it',
      'Balance, alignment and safety check once the repair is complete',
      'A tidy work area when we leave',
    ],
    process: [
      {
        title: 'Call or send a photo',
        text: 'Tell us what your door is doing, or upload a photo through our contact form. We’ll book a time that suits you, including same-day where a technician is available.',
      },
      {
        title: 'Inspect & quote',
        text: 'Your technician checks the whole system, explains the fault and gives you a clear price before any work starts.',
      },
      {
        title: 'Repair & test',
        text: 'With your approval we carry out the repair, then test the door through several full cycles to make sure it runs smoothly and safely.',
      },
    ],
    faqs: [
      {
        q: 'Do you repair all types of garage doors?',
        a: 'We work on the residential door styles you’ll find across Adelaide, including roller doors, sectional (panel) doors and tilt doors. Let us know your door type when you call and we’ll come prepared.',
      },
      {
        q: 'Will you try to sell me a new door?',
        a: 'No. We specialise in repairs and servicing, not new door installation. Our goal is to get your existing door working safely and reliably, and we’ll only recommend parts that genuinely need replacing.',
      },
      {
        q: 'Can I send a photo before booking?',
        a: 'Yes. Upload a photo with your enquiry and describe what’s happening. It helps us understand the problem and bring the right parts, although a proper diagnosis still needs an on-site inspection.',
      },
    ],
    image: '/images/services/garage-door-repairs.jpg',
  },

  // 2. Spring Replacement
  {
    slug: 'garage-door-spring-replacement',
    title: 'Garage Door Spring Replacement',
    shortTitle: 'Spring Replacement',
    icon: 'spring',
    excerpt:
      'Broken or worn springs replaced safely by a trained technician. Springs carry the weight of your door, so this is never a DIY job.',
    metaTitle: 'Garage Door Spring Replacement Adelaide | DR Garage',
    metaDescription:
      'Broken garage door spring in Adelaide? We replace torsion and roller door springs safely and test the door before we leave. Call DR Garage now.',
    heroLead:
      'Garage door springs do the heavy lifting, balancing the full weight of your door every time it opens and closes. When a spring breaks, the door can become dangerously heavy and unpredictable. Our technicians replace springs safely and set the correct tension so your door runs smoothly again.',
    intro: [
      'Springs are under significant tension and wear out over time through everyday use. A broken spring often announces itself with a loud bang from the garage, or a door that suddenly won’t lift. Whether you have a sectional door with torsion springs or a roller door with a spring-loaded drum, we have the experience to handle it safely.',
      'Please don’t use the door, or try to force it open, if you suspect a broken spring. Doing so can damage the motor, cables and tracks, and can put people at risk. Give us a call and we’ll get a technician out to you as soon as possible.',
      'We match replacement springs to your door’s size and weight, then adjust and balance the door properly. Before we start, you’ll know exactly what’s needed and what it will cost, with no surprises on the invoice.',
    ],
    signs: [
      'A loud bang came from the garage, then the door stopped working',
      'The door feels extremely heavy when lifted by hand',
      'The motor strains or hums but the door barely moves',
      'A visible gap or break in a spring above the door',
      'The door slams shut or won’t stay open halfway',
      'A roller door has lost tension and sags or drops',
    ],
    included: [
      'Inspection of springs, cables, drums and bearings',
      'Correctly matched replacement springs for your door',
      'Professional tensioning and door balancing',
      'Check of related parts that may have been stressed by the failure',
      'Safety and operation test through multiple cycles',
      'Advice on keeping your new springs in good condition',
    ],
    process: [
      {
        title: 'Make the door safe',
        text: 'Stop using the door and give us a call. If your car is trapped, let us know so we can prioritise your booking where possible.',
      },
      {
        title: 'Assess & quote',
        text: 'We identify the spring type and condition, check for related damage and give you a clear quote before starting.',
      },
      {
        title: 'Replace & balance',
        text: 'We fit the new springs, set the correct tension and balance the door so it lifts evenly and stays put.',
      },
      {
        title: 'Test & explain',
        text: 'We run the door through several full cycles and walk you through what we’ve done.',
      },
    ],
    faqs: [
      {
        q: 'Why shouldn’t I replace a garage door spring myself?',
        a: 'Springs store a large amount of energy. Releasing or winding them without the right tools and training can cause serious injury. It’s a job best left to a trained technician.',
      },
      {
        q: 'Should both springs be replaced at the same time?',
        a: 'On doors with two springs, they have usually done the same amount of work, so when one fails the other is often close behind. We’ll check the condition of both and explain your options. We won’t replace anything that doesn’t need it.',
      },
      {
        q: 'Can you replace the spring in a roller door?',
        a: 'Yes. Roller doors use a spring-loaded drum rather than overhead torsion springs, and we can re-tension or repair these as well.',
      },
    ],
    image: '/images/services/garage-door-spring-replacement.jpg',
  },

  // 3. Cable & Roller Repairs
  {
    slug: 'cable-roller-repairs',
    title: 'Garage Door Cable & Roller Repairs',
    shortTitle: 'Cable & Roller Repairs',
    icon: 'cable',
    excerpt:
      'Frayed cables, worn rollers and off-track doors repaired properly, so your door runs quietly and safely again.',
    metaTitle: 'Garage Door Cable & Roller Repairs Adelaide',
    metaDescription:
      'Snapped cable, worn rollers or a door off its track? DR Garage repairs garage door cables and rollers across Adelaide. Book your repair today.',
    heroLead:
      'Cables and rollers keep your garage door lifting evenly and running smoothly along its tracks. When a cable frays or a roller wears out, the door can jam, tilt or come off its track altogether. We repair and replace cables, rollers and tracks across Adelaide, and we get your door back in line safely.',
    intro: [
      'Lift cables work alongside the springs to raise and lower the door, while rollers guide it through the tracks. Over time, cables can fray or snap, and rollers can wear, crack or seize. Left unchecked, these small parts can lead to a door that hangs crooked or drops unexpectedly.',
      'If a cable has snapped or your door has come off its track, please stop using it. A door under uneven tension can shift suddenly and is a genuine safety risk. Our technicians have the tools to secure the door, realign it and replace the damaged parts.',
      'As always, we’ll show you what’s worn and explain what needs replacing before we begin. We only replace parts that genuinely need it, and we check the rest of the system so you’re not caught out again a few weeks later.',
    ],
    signs: [
      'A cable is frayed, loose or hanging from the drum',
      'The door sits crooked or one side lifts before the other',
      'The door has jumped off its track or is jammed',
      'Rattling, squeaking or grinding as the door moves',
      'Rollers are cracked, wobbly or not turning freely',
      'Tracks are bent, dented or out of alignment',
    ],
    included: [
      'Inspection of cables, drums, rollers, hinges and tracks',
      'Replacement of frayed or snapped lift cables',
      'Replacement of worn or damaged rollers',
      'Track realignment and straightening where possible',
      'Re-balancing the door after the repair',
      'Full operation and safety test',
    ],
    process: [
      {
        title: 'Secure the door',
        text: 'Our first priority is making the door safe, particularly if it has come off its track or is hanging unevenly.',
      },
      {
        title: 'Diagnose & quote',
        text: 'We check the cables, rollers and tracks, explain what’s damaged and give you a clear quote.',
      },
      {
        title: 'Repair & realign',
        text: 'We replace the worn parts, realign the tracks and balance the door so it travels evenly.',
      },
      {
        title: 'Test',
        text: 'We cycle the door several times to confirm it runs smoothly and quietly before we leave.',
      },
    ],
    faqs: [
      {
        q: 'What causes a garage door to come off its track?',
        a: 'Common causes include worn rollers, a snapped cable, bent tracks or the door being bumped by a car. We’ll find the cause so the problem doesn’t simply happen again.',
      },
      {
        q: 'Why is my garage door so noisy?',
        a: 'Noise is often a sign of worn rollers, dry hinges or loose hardware. Replacing tired rollers and servicing the moving parts usually makes a noticeable difference.',
      },
    ],
    image: '/images/services/cable-roller-repairs.jpg',
  },

  // 4. Motor / Opener Repair & Installation
  {
    slug: 'garage-door-motor-repair-installation',
    title: 'Garage Door Motor Repair & Installation',
    shortTitle: 'Motor & Opener Repairs',
    icon: 'motor',
    excerpt:
      'Repairs and replacement for garage door motors and openers, with options to suit your door, your budget and your needs.',
    metaTitle: 'Garage Door Motor Repair & Installation Adelaide',
    metaDescription:
      'Garage door motor not working? We repair and replace openers for roller, sectional and tilt doors across Adelaide. Get a clear quote. Call us today.',
    heroLead:
      'When your garage door motor stops responding, runs intermittently or struggles to lift the door, it’s time for a professional look. DR Garage repairs existing openers and installs replacement motors for roller, sectional and tilt doors across metropolitan Adelaide.',
    intro: [
      'A motor that won’t run isn’t always a motor problem. Sometimes the cause is a broken spring, a jammed track, a misaligned safety sensor or a simple wiring fault. We check the whole system first, so you don’t end up paying for a new opener you don’t need.',
      'If your motor can be repaired, we’ll repair it. If it has reached the end of its life, or isn’t suited to the size and weight of your door, we’ll talk you through several replacement options to suit your budget and explain the difference between them in plain terms.',
      'Every installation includes setting the travel limits and force settings, programming your remotes and testing the safety features. You’ll know the full price before we start, and we’ll show you how everything works before we leave.',
    ],
    signs: [
      'The motor hums or clicks but the door doesn’t move',
      'The door only works some of the time',
      'The door stops or reverses partway for no clear reason',
      'The motor strains, runs slowly or makes grinding noises',
      'Remotes and wall buttons have both stopped working',
      'Your existing opener is old, noisy or no longer reliable',
    ],
    included: [
      'Diagnosis of the motor, power supply, sensors and door mechanics',
      'Repair of existing openers where it makes sense',
      'Replacement motor options suited to your door and budget',
      'Professional installation, travel limit and force setup',
      'Programming of remotes and wall controls',
      'Safety reversal and full operation testing',
    ],
    process: [
      {
        title: 'Check the whole system',
        text: 'We confirm whether the fault is in the motor itself or elsewhere in the door, such as the springs, tracks or sensors.',
      },
      {
        title: 'Repair or replace options',
        text: 'We explain whether a repair is worthwhile, and if not, we take you through replacement options and prices.',
      },
      {
        title: 'Install & program',
        text: 'We fit or repair the opener, set it up for your door and program your remotes.',
      },
      {
        title: 'Test & handover',
        text: 'We test the safety features and show you how to use the opener, including the manual release.',
      },
    ],
    faqs: [
      {
        q: 'Can you install a motor on my existing manual door?',
        a: 'In many cases, yes. We’ll first check that the door is in good working order and properly balanced, because a motor should never be used to compensate for a heavy or faulty door.',
      },
      {
        q: 'Is it worth repairing an older motor?',
        a: 'Sometimes it is, sometimes it isn’t. It depends on the fault, the age of the unit and whether parts are available. We’ll give you an honest recommendation and the price of each option.',
      },
      {
        q: 'How do I open my garage door during a power outage?',
        a: 'Most openers have a manual release cord or lever that disconnects the door from the motor. We’ll show you where yours is and how to use it safely.',
      },
    ],
    image: '/images/services/garage-door-motor-repair-installation.jpg',
  },

  // 5. Remote & Keypad Programming
  {
    slug: 'remote-keypad-programming',
    title: 'Garage Door Remote & Keypad Programming',
    shortTitle: 'Remote & Keypad Programming',
    icon: 'remote',
    excerpt:
      'New, replacement or extra remotes and keypads programmed to your opener, plus troubleshooting when they stop working.',
    metaTitle: 'Garage Remote & Keypad Programming Adelaide',
    metaDescription:
      'Lost a garage remote or need a new keypad? We supply, program and troubleshoot garage door remotes and keypads across Adelaide. Call DR Garage.',
    heroLead:
      'Lost a remote, moved into a new home or simply need a spare? We program garage door remotes and keypads to suit your opener, and we track down the cause when they stop responding. It’s a quick job that makes a real difference to your security and convenience.',
    intro: [
      'Remotes get lost, damaged and worn out, and when you move house there’s no way of knowing how many old remotes are still out there. Reprogramming your opener and clearing old codes is one of the simplest ways to improve the security of your home.',
      'A wireless keypad is a handy addition for family members, kids coming home from school or anyone who’d rather not carry a remote. We’ll fit it in a sensible spot and set it up with a code of your choice.',
      'If your remote has suddenly stopped working, the cause might be the battery, the remote itself, the receiver or the opener. We test each part to find the real fault, so you only pay for what genuinely needs fixing.',
    ],
    signs: [
      'You’ve lost a remote or had one stolen',
      'You’ve just moved into a new home',
      'The remote only works from very close to the door',
      'Some remotes work but others don’t',
      'You’d like a keypad for keyless entry',
      'You want extra remotes for family members',
    ],
    included: [
      'Compatibility check for your existing opener',
      'Supply of suitable replacement or additional remotes',
      'Programming of new remotes and keypads',
      'Clearing of old or lost remote codes on request',
      'Keypad installation and code setup',
      'Troubleshooting of range and signal issues',
    ],
    process: [
      {
        title: 'Tell us about your opener',
        text: 'Let us know what you need. A photo of your remote or motor unit helps us bring compatible options.',
      },
      {
        title: 'Check & quote',
        text: 'We confirm compatibility, test the existing setup and give you a clear price.',
      },
      {
        title: 'Program & test',
        text: 'We program your remotes or keypad, clear old codes if requested and test everything from the driveway.',
      },
    ],
    faqs: [
      {
        q: 'Will a new remote work with my existing motor?',
        a: 'It depends on the make and age of your opener. We’ll check compatibility before supplying anything, and if your opener needs a different solution we’ll explain your options.',
      },
      {
        q: 'Can you stop a lost remote from opening my garage?',
        a: 'Yes. We can clear the stored codes from your opener and reprogram only the remotes you still have, so a lost or stolen remote no longer works.',
      },
    ],
    image: '/images/services/remote-keypad-programming.jpg',
  },

  // 6. Garage Door Servicing & Maintenance
  {
    slug: 'garage-door-servicing',
    title: 'Garage Door Servicing & Maintenance',
    shortTitle: 'Servicing & Maintenance',
    icon: 'service',
    excerpt:
      'A thorough annual service keeps your door running smoothly, quietly and safely, and helps catch small problems early.',
    metaTitle: 'Garage Door Servicing & Maintenance Adelaide',
    metaDescription:
      'Keep your garage door safe and quiet with a professional service. We service roller, sectional and tilt doors across Adelaide. Book a service today.',
    heroLead:
      'Like your car, your garage door runs best with regular care. A professional service checks, adjusts and lubricates the moving parts, helps your door run quietly and safely, and catches worn components before they turn into a breakdown. We generally recommend a service once a year.',
    intro: [
      'Your garage door may open and close thousands of times a year. Over time, springs lose tension, hardware works loose, rollers wear and the door can drift out of balance. These changes happen gradually, so they’re easy to miss until something fails.',
      'Our service covers the whole door and opener. We adjust what needs adjusting, lubricate the moving parts and test the safety features. If we find anything that needs attention, we’ll show you, explain why it matters and give you a price. There’s no pressure to go ahead.',
      'Annual servicing is the simplest way to extend the life of your door and motor, and to avoid the inconvenience of being locked in or out. How often your door needs a service also depends on the manufacturer’s guidelines and how often it’s used.',
    ],
    signs: [
      'It’s been more than a year since your last service',
      'The door has become noisier or rougher',
      'The door moves more slowly than it used to',
      'The door feels heavy or uneven when lifted by hand',
      'The opener struggles or reverses unexpectedly',
      'You’ve just moved in and don’t know the door’s history',
    ],
    included: [
      'Inspection of springs, cables, rollers, hinges and tracks',
      'Lubrication of all moving parts',
      'Tightening of loose hardware and fixings',
      'Door balance and spring tension check',
      'Opener check, including force settings and safety reversal',
      'A clear report on anything that needs attention, with no pressure',
    ],
    process: [
      {
        title: 'Book your service',
        text: 'Choose a time that suits you, Monday to Saturday.',
      },
      {
        title: 'Inspect & adjust',
        text: 'We work through the whole door and opener, adjusting, tightening and lubricating as we go.',
      },
      {
        title: 'Report & recommend',
        text: 'We tell you what we found. If any part needs replacing, we explain why and give you a clear price before doing anything.',
      },
    ],
    faqs: [
      {
        q: 'What’s the difference between a service and a repair?',
        a: 'A service is preventative maintenance: checking, adjusting and lubricating a door that is still working. A repair fixes a specific fault. Regular servicing often helps you avoid the more inconvenient repairs.',
      },
      {
        q: 'Can I lubricate my garage door myself between services?',
        a: 'Light lubrication of rollers and hinges is fine, but avoid adjusting springs or cables yourself. Ask your technician which products suit your door and we’ll point you in the right direction.',
      },
    ],
    image: '/images/services/garage-door-servicing.jpg',
  },

  // 7. Emergency Garage Door Repairs
  {
    slug: 'emergency-garage-door-repairs',
    title: 'Emergency Garage Door Repairs',
    shortTitle: 'Emergency Repairs',
    icon: 'emergency',
    excerpt:
      '24/7 emergency garage door repairs, Monday to Saturday, for doors stuck open, stuck shut or unsafe to use.',
    metaTitle: 'Emergency Garage Door Repairs Adelaide | DR Garage',
    metaDescription:
      'Garage door stuck open or car trapped inside? DR Garage offers 24/7 emergency garage door repairs in Adelaide, Monday to Saturday. Call now.',
    heroLead:
      'A garage door stuck open at night leaves your home exposed, and one stuck shut can leave your car trapped when you need it most. DR Garage provides 24/7 emergency garage door repairs, Monday to Saturday, across metropolitan Adelaide.',
    intro: [
      'Some garage door problems simply can’t wait. A snapped spring, a broken cable or a door that has come off its track can leave your home unsecured or your car locked in. Emergency callouts are given priority, and we’ll get a technician to you as quickly as we can.',
      'While you wait, please don’t try to force the door or use it if a spring or cable is broken. A damaged door can move suddenly and cause injury. Keep children and pets clear, and if it’s safe to do so, let us know what you can see when you call.',
      'Even in an emergency, our approach doesn’t change. We explain the problem, give you a clear quote before any work begins and only carry out the repairs you actually need. If a full repair needs parts we don’t have on hand, we’ll make the door safe and secure, and arrange to come back to finish the job.',
    ],
    signs: [
      'The door is stuck open and your home isn’t secure',
      'Your car is trapped inside the garage',
      'A spring or cable has snapped',
      'The door has come off its track or is hanging unevenly',
      'The door has been hit by a vehicle',
      'The door won’t close after a storm or power outage',
    ],
    included: [
      'Priority response, 24/7, Monday to Saturday',
      'Making the door safe and secure as the first priority',
      'On-the-spot diagnosis and a clear quote',
      'Emergency repairs to springs, cables, tracks and motors',
      'Temporary securing of the door if parts need to be ordered',
      'Follow-up visit to complete the repair where needed',
    ],
    process: [
      {
        title: 'Call us straight away',
        text: 'Phone us any time, day or night, Monday to Saturday. Tell us what has happened and whether your home or car is affected.',
      },
      {
        title: 'Priority dispatch',
        text: 'Emergencies are prioritised, and we send a technician to you as soon as one is available.',
      },
      {
        title: 'Make safe & quote',
        text: 'We secure the door, diagnose the fault and give you a clear quote before any repair work.',
      },
      {
        title: 'Repair or secure',
        text: 'We complete the repair on the spot where possible, or secure the door and book a return visit.',
      },
    ],
    faqs: [
      {
        q: 'Do you offer emergency service on Sundays?',
        a: 'Our 24/7 emergency service runs Monday to Saturday. We’re closed on Sundays, but you’re welcome to leave a message or send an enquiry and we’ll be in touch first thing Monday.',
      },
      {
        q: 'What should I do while I wait for the technician?',
        a: 'Stop using the door, don’t try to force it, and keep people and pets clear. If the door is stuck open, move valuables inside the house if you can do so safely.',
      },
      {
        q: 'Will I know the cost before an emergency repair starts?',
        a: 'Yes. Even in an emergency, your technician will explain the fault and give you a clear quote before any repair work begins, so you can decide how to proceed.',
      },
    ],
    image: '/images/services/emergency-garage-door-repairs.jpg',
  },
];
