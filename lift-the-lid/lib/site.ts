/* ===================================================================
   Everything the restaurant would want to change lives in this file:
   business details, the eight hero dishes, the menu and the copy.
   =================================================================== */

export type Day = 'Mon' | 'Tue' | 'Wed' | 'Thu' | 'Fri' | 'Sat' | 'Sun';
export const DAYS: Day[] = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export const SITE = {
  name: 'Mr. Biriyaniwala',
  timeZone: 'Australia/Adelaide',
  city: 'Adelaide',
  // Placeholder number from the range Australia keeps for fiction: replace before launch.
  phone: { label: '(08) 7010 0142', href: 'tel:+61870100142' },
  // 24-hour opening times, one list per day. [] = closed.
  // A closing time earlier than the opening time runs past midnight.
  hours: {
    Mon: [['11:30', '22:00']],
    Tue: [['11:30', '22:00']],
    Wed: [['11:30', '22:00']],
    Thu: [['11:30', '22:00']],
    Fri: [['11:30', '23:00']],
    Sat: [['11:30', '23:00']],
    Sun: [['11:30', '22:00']]
  } as Record<Day, [string, string][]>,
  address: {
    lines: ['42 Saffron Lane', 'Adelaide SA 5000'],
    maps: 'https://www.google.com/maps/search/?api=1&query=42+Saffron+Lane+Adelaide+SA+5000'
  },
  instagram: { label: '@mr.biriyaniwala', href: 'https://www.instagram.com/' },
  currency: '$'
};

/* The hero: one dish per screen, in serving order.
   clip  = public/media/hero/<clip>.mp4 and <clip>-m.mp4 (phones)
   still = public/media/img/<still>.webp, shown until the clip has loaded
   word  = the giant word behind the dish, accent = the hero colour while it is served
   box   = where the food sits in the clip, in % from its top left corner: left top right bottom.
           The page uses it to keep the dish clear of the text.
   fade  = how much of the clip's top and bottom edge to fade, in %. */
export type Dish = {
  clip: string; still: string; word: string; accent: string; box: string; fade: string;
  cat: string; hi: string; lead: string; name: string; text: string; price: number;
};
export const DISHES: Dish[] = [
  { clip: 'biryani', still: 'handi-dum', word: 'Biriyani', accent: '#f0a032', box: '20 23 79 95', fade: '24 4',
    cat: 'Sealed in copper', hi: 'बिरयानी', lead: 'Hyderabadi dum', name: 'biriyani', price: 24,
    text: 'Aged basmati, chicken on the bone and saffron milk, shut under a rope of dough for ninety minutes. We crack it open at your table, never before.' },
  { clip: 'butter-chicken', still: 'butter-chicken', word: 'Makhani', accent: '#ff7d2e', box: '16 17 84 84', fade: '8 4',
    cat: 'From the kadai', hi: 'मक्खनी', lead: 'Old Delhi', name: 'butter chicken', price: 23,
    text: 'Charred tikka in tomatoes cooked down until they give up. Finished with white butter, then a little more white butter.' },
  { clip: 'tandoori', still: 'tandoori', word: 'Tandoori', accent: '#ea4a2a', box: '20 27 78 87', fade: '8 4',
    cat: 'Off the charcoal', hi: 'तंदूरी', lead: 'Twelve-hour', name: 'tandoori chicken', price: 19,
    text: 'Overnight in yoghurt and Kashmiri chilli, then a few loud minutes at 480°C. The black bits are the best bits.' },
  { clip: 'seekh', still: 'seekh', word: 'Seekh', accent: '#c9874a', box: '10 14 90 95', fade: '8 4',
    cat: 'On the skewer', hi: 'सीख', lead: 'Hand-pressed', name: 'lamb seekh', price: 18,
    text: 'South Australian lamb, minced twice with green chilli and ginger, pressed on by hand and brushed with ghee while it still spits.' },
  { clip: 'paneer', still: 'paneer', word: 'Tikka', accent: '#f58b2c', box: '18 14 81 88', fade: '8 4',
    cat: 'Vegetarian, no apologies', hi: 'पनीर', lead: 'Charred', name: 'paneer tikka', price: 17,
    text: 'Paneer pressed in-house, capsicum, red onion and an orange marinade that has ended several arguments about needing meat.' },
  { clip: 'dal', still: 'dal', word: 'Dal', accent: '#bf7448', box: '23 14 75 95', fade: '8 4',
    cat: 'Overnight pot', hi: 'दाल', lead: 'Last night’s', name: 'dal makhani', price: 16,
    text: 'Black lentils and kidney beans left on the embers after we lock up. By lunch they have turned to silk.' },
  { clip: 'naan', still: 'naan', word: 'Naan', accent: '#e6bd78', box: '8 12 95 90', fade: '8 14',
    cat: 'Slapped to the wall', hi: 'नान', lead: 'Garlic butter', name: 'naan', price: 5.5,
    text: 'Ninety seconds on the clay, blistered, buttered and torn. Order one each. You will not share it well.' },
  { clip: 'lassi', still: 'lassi', word: 'Lassi', accent: '#ffc35a', box: '36 11 62 90', fade: '8 16',
    cat: 'For the chilli', hi: 'लस्सी', lead: 'Kesar mango', name: 'lassi', price: 8,
    text: 'Thick yoghurt, Kesar mango, pistachio and saffron. The fire brigade, served in a tall glass.' }
];

/* The menu: one tab per group. veg marks a vegetarian dish.
   still: an image in public/media/img/ puts the dish in the eight big rows at the top, in this order. */
export type MenuItem = { name: string; text: string; price: number; veg?: boolean; still?: string };
export const MENU: { tab: string; items: MenuItem[] }[] = [
  { tab: 'Biryani', items: [
    { name: 'Hyderabadi dum biriyani', text: 'Chicken on the bone, aged basmati, saffron milk. Sealed ninety minutes.', price: 24, still: 'handi-dum' },
    { name: 'Lamb dum biriyani', text: 'Slow lamb shoulder, fried onion, mint. For two, if you must.', price: 28 },
    { name: 'Subz dum biriyani', text: 'Seasonal vegetables, paneer and cashew under the same lid.', price: 21, veg: true },
    { name: 'The feast, for four', text: 'A family handi, tandoori chicken, seekh, naan and lassi all round.', price: 119, still: 'feast' }
  ] },
  { tab: 'Tandoor', items: [
    { name: 'Tandoori chicken', text: 'Twelve hours in yoghurt and Kashmiri chilli, then 480°C.', price: 19, still: 'tandoori' },
    { name: 'Lamb seekh', text: 'Minced twice, pressed by hand, brushed with ghee.', price: 18, still: 'seekh' },
    { name: 'Paneer tikka', text: 'House paneer, capsicum, red onion, orange marinade.', price: 17, veg: true, still: 'paneer' },
    { name: 'Malai prawns', text: 'Cream, cardamom, a kiss of charcoal.', price: 26 }
  ] },
  { tab: 'Curries', items: [
    { name: 'Old Delhi butter chicken', text: 'Tikka, tomatoes cooked down, white butter twice.', price: 23, still: 'butter-chicken' },
    { name: 'Dal makhani', text: 'Black lentils on the embers overnight.', price: 16, veg: true, still: 'dal' },
    { name: 'Mirchi ka salan', text: 'Green chillies in peanut and sesame. The biryani’s best friend.', price: 12, veg: true },
    { name: 'Lamb nihari', text: 'Bone marrow, ginger, a long night.', price: 27 }
  ] },
  { tab: 'Breads & sides', items: [
    { name: 'Garlic butter naan', text: 'Blistered on the clay wall, torn at the table.', price: 5.5, veg: true, still: 'naan' },
    { name: 'Butter roti', text: 'Whole wheat, straight from the tandoor.', price: 4, veg: true },
    { name: 'Burani raita', text: 'Yoghurt, burnt garlic, a little chilli.', price: 6, veg: true },
    { name: 'Onion and lemon', text: 'Free, forever, as it should be.', price: 0, veg: true }
  ] },
  { tab: 'Sweets & drinks', items: [
    { name: 'Kesar mango lassi', text: 'Kesar mango, pistachio, saffron.', price: 8, veg: true },
    { name: 'Double ka meetha', text: 'Hyderabad’s bread pudding, fried in ghee, soaked in saffron syrup.', price: 11, veg: true },
    { name: 'Irani chai', text: 'Slow-brewed, thick with milk. Comes with an Osmania biscuit.', price: 5, veg: true },
    { name: 'Rose sharbat', text: 'Cold, pink and very sweet.', price: 6, veg: true }
  ] }
];

export const MARQUEE: (string | { hi: string })[][] = [
  ['Dum Pukht', 'Saffron', 'Sealed in Copper', { hi: 'बिरयानी' }, 'Aged Basmati', 'Ninety Minutes'],
  ['Live charcoal', { hi: 'तंदूर' }, 'Ghee, then more ghee', 'Twelve-hour marinade', { hi: 'दम' }, 'Opened at your table']
];

/* The Dum: {film} marks a small film that opens between the words. */
export const MANIFESTO = 'Dum means breath, and we hold ours for ninety minutes. Rice, chicken and eleven spices {spices} go into a copper handi. The lid goes on, a rope of dough goes round, and the steam {steam} has nowhere to go but back into the rice. No stirring. No peeking. Next door the charcoal {tandoori} handles anyone who cannot wait.';

/* film: public/media/v/<film>.mp4, or image: public/media/img/<image>.webp */
export const STEPS = [
  { name: 'Marinate', hi: 'मसाला', film: 'tandoori', cursor: 'Look', time: '12 hours', text: 'Yoghurt, chilli, ginger and patience. The chicken goes in the night before and comes out with opinions.' },
  { name: 'Parboil', hi: 'चावल', film: 'ingredients', cursor: 'Look', time: '6 minutes', text: 'Aged basmati, pulled from the water at seven tenths cooked. The handi finishes the sum.' },
  { name: 'Layer', hi: 'परत', film: 'gravy-pour', cursor: 'Look', time: 'By hand', text: 'Meat, rice, fried onion, mint, saffron milk, ghee. Then all of it again, because we are not monsters.' },
  { name: 'Seal', hi: 'दम', image: 'handi-dum', cursor: 'Dum', time: '90 minutes', text: 'A rope of dough, pressed round the rim until the pot stops breathing. Now everyone waits, including us.' },
  { name: 'Lift', hi: 'खुशबू', film: 'biryani', cursor: 'Dum', time: 'One breath', text: 'We crack the crust in front of you. The first cloud of steam belongs to the table. Lean in.' }
];

export const SPICES = [
  ['Saffron', 'केसर', 'Soaked in warm milk, counted like money.'],
  ['Green cardamom', 'हरी इलायची', 'The one you bite by accident and forgive.'],
  ['Black cardamom', 'बड़ी इलायची', 'Smoke, camphor, and a bad temper.'],
  ['Cloves', 'लौंग', 'Four per pot. Five is a dentist.'],
  ['Cinnamon', 'दालचीनी', 'Bark, not powder. This is not a latte.'],
  ['Star anise', 'चक्र फूल', 'One star. The only one-star thing here.'],
  ['Bay leaf', 'तेज पत्ता', 'Whoever finds it does the dishes.'],
  ['Mace', 'जावित्री', 'Nutmeg’s quieter, better-dressed sister.'],
  ['Nutmeg', 'जायफल', 'Three strokes on the grater, no more.'],
  ['Royal cumin', 'शाही जीरा', 'Thinner, darker, and knows it.'],
  ['Black pepper', 'काली मिर्च', 'Cracked, so you hear it first.']
] as const;

export const TILTS = [
  { name: 'Tandoori chicken', film: 'tandoori', text: 'Overnight in Kashmiri chilli. Eight minutes in hell.' },
  { name: 'Lamb seekh', film: 'seekh', text: 'Pressed on by hand. It should drip. Let it.' },
  { name: 'Paneer tikka', film: 'paneer', text: 'Gets the same flame and none of the pity.' }
];

export const POUR_DISHES = [
  { name: 'Butter chicken', film: 'butter-chicken' },
  { name: 'Dal makhani', film: 'dal' },
  { name: 'Garlic naan', film: 'naan' },
  { name: 'Mango lassi', film: 'lassi' }
];

/* House rules: add or remove one and the dots follow. */
export const RULES: [string, string][] = [
  ['Leftovers are a compliment.', 'Containers are on the house.'],
  ['The lid comes off at the table.', 'Phones may eat first, once.'],
  ['Ask for it mild and we will do it.', 'We will also call your mother.'],
  ['The last seekh goes to whoever', 'stops being polite about it.']
];

export const COUNTERS = [
  { value: 90, unit: ' min', label: 'on dum' },
  { value: 11, unit: '', label: 'spices, toasted daily' },
  { value: 480, unit: '°C', label: 'in the tandoor' },
  { value: 12, unit: ' hrs', label: 'marinade' }
];

/* ------------------------------------------------------------ helpers */
export const price = (n: number) => (n === 0 ? 'Free' : SITE.currency + (Number.isInteger(n) ? n : n.toFixed(2)));

/** Opening hours, with consecutive days that share hours on one row. */
export function hoursRows() {
  const say = (h: [string, string][]) => (h.length ? h.map(([a, b]) => `${a} – ${b}`).join(', ') : 'Closed');
  const rows: { days: Day[]; text: string }[] = [];
  for (const d of DAYS) {
    const text = say(SITE.hours[d]), last = rows.at(-1);
    if (last && last.text === text) last.days.push(d); else rows.push({ days: [d], text });
  }
  return rows.map(r => ({ ...r, label: r.days.length > 1 ? `${r.days[0]} – ${r.days.at(-1)}` : r.days[0] }));
}

/** Is the restaurant open at this moment, in its own time zone? */
export function openStatus(now = new Date()) {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: SITE.timeZone, weekday: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(now).map(x => [x.type, x.value]));
  const mins = (t: string) => { const [h, m] = t.split(':'); return +h * 60 + +m; };
  const today = DAYS.indexOf(p.weekday as Day), t = mins(p.hour + ':' + p.minute);
  for (const [a, b] of SITE.hours[DAYS[today]]) {
    const from = mins(a), to = mins(b);
    if (t >= from && (t < to || to <= from)) return { open: true, text: 'Open now' };
  }
  for (const [a, b] of SITE.hours[DAYS[(today + 6) % 7]]) if (mins(b) <= mins(a) && t < mins(b)) return { open: true, text: 'Open now' };
  for (let i = 0; i < 8; i++) {
    const day = DAYS[(today + i) % 7], next = SITE.hours[day].find(([a]) => i || mins(a) > t);
    if (next) return { open: false, text: `Closed · opens ${i > 1 ? day + ' ' : ''}${next[0]}` };
  }
  return { open: false, text: 'Closed' };
}
