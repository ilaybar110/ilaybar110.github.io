export interface FaqItem {
  q: string;
  a: string;
}

// Client-supplied FAQ (translated from Hebrew, Australian English).
export const faq: FaqItem[] = [
  {
    q: 'How much does it cost to repair a garage door?',
    a: 'The price depends on the type of fault, the condition of the door and the parts required. Our technician will inspect your door and give you a clear quote before any work begins.',
  },
  {
    q: 'Is there a call-out fee?',
    a: 'Yes. However, if you approve the quote and go ahead with the repair, the call-out fee is waived.',
  },
  {
    q: 'Can you come out today?',
    a: 'We offer same-day service subject to technician availability, with priority given to emergencies.',
  },
  {
    q: "Why won't my garage door open or close?",
    a: 'The cause could be the motor, springs, cables, sensors or tracks. A professional inspection is needed for an accurate diagnosis.',
  },
  {
    q: 'How much does it cost to replace a garage door motor?',
    a: 'It depends on the size and weight of your door and the type of motor. We offer several options to suit your budget and needs.',
  },
  {
    q: 'Is there a warranty on parts and labour?',
    a: 'Yes, depending on the type of repair and the parts installed. Warranty terms are provided to you before any work is carried out.',
  },
  {
    q: 'How long does a garage door repair take?',
    a: 'Most standard repairs take between 30 and 90 minutes, depending on the complexity of the fault and the availability of parts.',
  },
  {
    q: 'Should I repair or replace my garage door?',
    a: "We'll assess the condition of your door and recommend the most cost-effective option for you — with no unnecessary part replacements.",
  },
  {
    q: 'How often should my garage door be serviced?',
    a: "We generally recommend a professional service once a year, depending on the manufacturer's guidelines and how often the door is used.",
  },
  {
    q: 'Can I use my garage door if a spring or cable is broken?',
    a: "No, we don't recommend it. Using the door in that condition can cause further damage and put people at risk. Stop using it and book a technician.",
  },
];
