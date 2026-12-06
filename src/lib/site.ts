// Website content for Ripple Swim School. Sample copy and contact details: replace with the club's real ones.

export const NAV = [
  { href: '/classes', label: 'Classes' },
  { href: '/timetable', label: 'Timetable' },
  { href: '/prices', label: 'Prices' },
  { href: '/about', label: 'Pool & safety' },
  { href: '/faq', label: 'FAQ' },
  { href: '/contact', label: 'Contact' },
] as const;

export const CONTACT = {
  phone: '+965 2200 0000',
  whatsapp: '+965 5000 0000',
  email: 'hello@ripple-swim.example',
  address: ['Ripple Swim School', 'Gulf Road, Block 3', 'Salmiya, Kuwait'],
  hours: [
    ['Sun – Thu', '3:30 – 8:00 pm'],
    ['Fri & Sat', '8:30 am – 1:00 pm'],
  ] as [string, string][],
};

/** What each group (lane) works on, and when a child is ready to move up. */
export const GROUP_DETAILS: Record<string, { summary: string; skills: string[]; moveUp: string }> = {
  ducks: {
    summary: 'Playful first steps in the water for our youngest swimmers, with a coach in the water for every 3 children.',
    skills: ['Getting comfortable in the water', 'Blowing bubbles and floating with support', 'Safe entries and exits', 'Kicking with a float'],
    moveUp: 'Can float on front and back with a little help',
  },
  seahorses: {
    summary: 'Building confidence to swim short distances alone, without armbands.',
    skills: ['Front and back float on their own', 'Face in the water and breathing', 'Glides and kicks to 5 m', 'Water safety: how to call for help'],
    moveUp: 'Swims 10 m on front without aids',
  },
  dolphins: {
    summary: 'Real strokes start here: front crawl and backstroke with good breathing.',
    skills: ['Front crawl with side breathing', 'Backstroke technique', 'Treading water for 30 seconds', 'Swim 25 m in one go'],
    moveUp: 'Swims 25 m front crawl and backstroke',
  },
  sharks: {
    summary: 'All four strokes, turns and longer swims for confident older children.',
    skills: ['Breaststroke and butterfly basics', 'Tumble turns and dives', 'Endurance sets up to 200 m', 'Survival skills in clothes'],
    moveUp: 'Swims 100 m in two strokes; coach recommendation',
  },
  squad: {
    summary: 'Training for teenagers who love swimming and want to race. Includes stroke analysis and gala preparation.',
    skills: ['Race starts and turns', 'Interval training and pacing', 'Video stroke analysis each block', 'Optional club galas'],
    moveUp: 'Top level: stay as long as they love it',
  },
};

export const FEATURES = [
  { icon: 'shield', title: 'Lifeguard on deck', text: 'A qualified lifeguard watches the pool at every session, on top of the coaches.' },
  { icon: 'users', title: 'Small groups', text: 'From 1 coach for 3 little ones up to 1 for 10 in the squad. Every child gets attention.' },
  { icon: 'award', title: 'Certified coaches', text: 'All coaches hold swimming-teacher and first-aid certificates, renewed every year.' },
  { icon: 'thermometer', title: 'Warm water', text: 'The indoor pool is heated to 29–30°C, so even beginners stay comfortable.' },
  { icon: 'clock', title: 'Times that fit', text: 'Morning, after-school and evening shifts, 45 minutes, twice a week.' },
  { icon: 'eye', title: 'Watch from the gallery', text: 'Parents can watch every class from the seated viewing area.' },
] as const;

export const FAQ: { q: string; a: string; group: 'Booking' | 'Classes' | 'Pool' }[] = [
  { group: 'Booking', q: 'How do I know which group my child should join?', a: 'Enter your child’s date of birth when you book. We match them to the group for their age and tell you if another lane fits better. If you’re unsure about their level, pick the group for their age and the coach will move them after the first class if needed.' },
  { group: 'Booking', q: 'How does the family discount work?', a: 'It’s automatic. Book 2 children in the same block and everyone gets 10% off. Book 3 or more and everyone gets 15% off. Siblings can be in different groups.' },
  { group: 'Booking', q: 'Can I pay at the pool?', a: 'Yes. Choose “Pay at reception” and we hold your places for 48 hours. Pay by card or cash at the desk before the first class.' },
  { group: 'Booking', q: 'What if we miss a class?', a: 'Let us know before the class and you can join one make-up session in the same block, in any shift with space.' },
  { group: 'Classes', q: 'How long is each class?', a: '45 minutes in the water, twice a week. A block is 4 weeks, so 8 classes.' },
  { group: 'Classes', q: 'Do parents stay?', a: 'Children under 5 need a parent on site. Everyone is welcome to watch from the viewing gallery.' },
  { group: 'Classes', q: 'What should my child bring?', a: 'Swimsuit, swim cap (long hair), goggles, a towel and a water bottle. We provide floats and equipment.' },
  { group: 'Pool', q: 'Is the pool indoors?', a: 'The main 25 m pool is indoors and heated to 29–30°C. In summer we also use the shaded outdoor pool for early and late sessions.' },
  { group: 'Pool', q: 'How do you keep children safe?', a: 'A lifeguard on deck at every session, low coach ratios, first-aid trained staff, and a check-in and check-out at reception for every child.' },
];
