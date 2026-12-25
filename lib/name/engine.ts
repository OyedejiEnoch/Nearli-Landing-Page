// Makes the street names on ahiver.com/name. A name and its character are each
// put together from separate parts, so two people rarely get the same card.
// Everything here is chosen from our own lists: a link can only ever show words
// we wrote, never something a stranger typed.
import { BODIES, COUNTS, type BodyId, type Look } from "./art"

export type Kind = "food" | "fashion" | "all"
/** `many` is the word after "of": Umbrella Doctor, but Doctor of Umbrellas. */
type Thing = { id: BodyId; name: string; many?: string; kind: Kind }

// Order matters: links that people have already shared point at these places.
// Add to the END of every list, and never remove or reorder.
export const THINGS: Thing[] = [
  { id: "puff", name: "Puff Puff", kind: "food" },
  { id: "suya", name: "Suya", kind: "food" },
  { id: "amala", name: "Amala", kind: "food" },
  { id: "danfo", name: "Danfo", kind: "all" },
  { id: "jollof", name: "Jollof", kind: "food" },
  { id: "boli", name: "Boli", kind: "food" },
  { id: "akara", name: "Akara", kind: "food" },
  { id: "moimoi", name: "Moi Moi", kind: "food" },
  { id: "zobo", name: "Zobo", kind: "food" },
  { id: "pepper", name: "Pepper", kind: "food" },
  { id: "okada", name: "Okada", kind: "all" },
  { id: "keke", name: "Keke", kind: "all" },
  { id: "gele", name: "Gele", kind: "fashion" },
  { id: "gen", name: "Small Gen", kind: "all" },
  { id: "water", name: "Pure Water", kind: "food" },
  { id: "bread", name: "Agege Bread", kind: "food" },
  { id: "chinchin", name: "Chin Chin", kind: "food" },
  { id: "corn", name: "Roasted Corn", kind: "food" },
  { id: "coconut", name: "Coconut", many: "Coconuts", kind: "food" },
  { id: "mango", name: "Mango", many: "Mangoes", kind: "food" },
  { id: "drum", name: "Talking Drum", many: "Talking Drums", kind: "all" },
  { id: "slippers", name: "Slippers", kind: "fashion" },
  { id: "umbrella", name: "Umbrella", many: "Umbrellas", kind: "all" },
  { id: "meatpie", name: "Meat Pie", many: "Meat Pies", kind: "food" },
  { id: "yam", name: "Yam", kind: "food" },
  { id: "torch", name: "Torchlight", many: "Torchlights", kind: "all" },
]

/** Hats and props that suit a title, so a Professor often wears the cap. */
type Title = { t: string; hat?: number; prop?: number }
const TITLES: Title[] = [
  { t: "Minister", prop: 1 }, { t: "Landlord", prop: 2 }, { t: "Professor", hat: 2 }, { t: "Governor", prop: 1 },
  { t: "Ambassador", prop: 6 }, { t: "Captain", hat: 5 }, { t: "General", hat: 6 }, { t: "President", prop: 3 },
  { t: "Chief", hat: 12 }, { t: "Senator", prop: 6 }, { t: "Mayor", hat: 5 }, { t: "Commissioner", prop: 6 },
  { t: "Inspector", prop: 7 }, { t: "Detective", prop: 7 }, { t: "Doctor", hat: 7 }, { t: "Engineer", hat: 4 },
  { t: "Director", prop: 4 }, { t: "Principal", prop: 6 }, { t: "Champion", prop: 8 }, { t: "Defender", hat: 4 },
  { t: "Guardian", prop: 2 }, { t: "Head Prefect", prop: 4 }, { t: "Class Captain", prop: 4 }, { t: "Manager", prop: 10 },
  { t: "Shareholder", prop: 6 }, { t: "Pilot", hat: 9 }, { t: "Lawyer", prop: 6 }, { t: "Referee", prop: 4 },
  { t: "Commander", hat: 6 }, { t: "Tenant", prop: 2 }, { t: "Spokesperson", prop: 3 }, { t: "Influencer", prop: 10 },
  { t: "Head Teacher", prop: 6 }, { t: "Treasurer", prop: 6 }, { t: "Legend", hat: 3 }, { t: "Boss", hat: 3 },
  { t: "Scientist", prop: 7 }, { t: "Coach", prop: 4 }, { t: "Judge", prop: 6 }, { t: "Superstar", prop: 3 },
  { t: "Security", prop: 4 }, { t: "Consultant", prop: 10 }, { t: "Chairperson", prop: 4 }, { t: "Godparent", hat: 1 },
]

const WORDS = [
  "", "Acting", "Retired", "Honourable", "Undercover", "Part-Time", "Certified", "Unofficial", "Senior", "Assistant",
  "Emergency", "Weekend", "Midnight", "Stubborn", "Humble", "Sharp Sharp", "Original", "Former", "Self-Made", "Sleepy",
  "Hungry", "Overnight", "Fearless", "Confused", "Number One", "Soft Life",
]

type Pattern = { make: (word: string, title: string, thing: string, many: string) => string; title: boolean; word: boolean }
const both = (w: string, rest: string) => (w ? `${w} ${rest}` : rest)
const PATTERNS: Pattern[] = [
  { make: (w, t, _x, xs) => both(w, `${t} of ${xs}`), title: true, word: true },
  { make: (w, t, x) => both(w, `${x} ${t}`), title: true, word: true },
  { make: (_w, _t, x) => `Chief ${x} Officer`, title: false, word: false },
  { make: (w, _t, _x, xs) => both(w, `Adviser on ${xs}`), title: false, word: true },
  { make: (w, _t, x) => both(w, `Head of ${x} Affairs`), title: false, word: true },
  { make: (_w, t, x) => `${t}, ${x} Union`, title: true, word: false },
  { make: (w, _t, x) => both(w, `${x} Lover`), title: false, word: true },
  { make: (_w, _t, _x, xs) => `Next of Kin to ${xs}`, title: false, word: false },
]

/** `more` = behind "More areas" on the page. The same areas, by name, as the app's own list. */
export type Place = { id: string; name: string; city: string; lat: number; lng: number; more?: boolean }
export const PLACES: Place[] = [
  { id: "bodija", name: "Bodija", city: "Ibadan", lat: 7.424, lng: 3.908 },
  { id: "akobo", name: "Akobo", city: "Ibadan", lat: 7.431, lng: 3.942 },
  { id: "ring-road", name: "Ring Road", city: "Ibadan", lat: 7.363, lng: 3.872 },
  { id: "challenge", name: "Challenge", city: "Ibadan", lat: 7.346, lng: 3.88 },
  { id: "agbowo", name: "Agbowo", city: "Ibadan", lat: 7.443, lng: 3.908 },
  { id: "dugbe", name: "Dugbe", city: "Ibadan", lat: 7.388, lng: 3.879 },
  { id: "oluyole", name: "Oluyole", city: "Ibadan", lat: 7.36, lng: 3.855 },
  { id: "ojoo", name: "Ojoo", city: "Ibadan", lat: 7.468, lng: 3.914 },
  { id: "ikeja", name: "Ikeja", city: "Lagos", lat: 6.602, lng: 3.351 },
  { id: "yaba", name: "Yaba", city: "Lagos", lat: 6.51, lng: 3.379 },
  { id: "lekki", name: "Lekki", city: "Lagos", lat: 6.448, lng: 3.474 },
  { id: "surulere", name: "Surulere", city: "Lagos", lat: 6.5, lng: 3.354 },
  { id: "ikorodu", name: "Ikorodu", city: "Lagos", lat: 6.616, lng: 3.508 },
  { id: "vi", name: "Victoria Island", city: "Lagos", lat: 6.428, lng: 3.421 },
  { id: "abuja", name: "Abuja", city: "", lat: 9.064, lng: 7.489 },
  { id: "abeokuta", name: "Abeokuta", city: "", lat: 7.156, lng: 3.345 },
  { id: "akure", name: "Akure", city: "", lat: 7.257, lng: 5.206 },
  { id: "osogbo", name: "Osogbo", city: "", lat: 7.771, lng: 4.557 },
  { id: "ilorin", name: "Ilorin", city: "", lat: 8.497, lng: 4.542 },
  { id: "benin", name: "Benin City", city: "", lat: 6.335, lng: 5.627 },
  { id: "ph", name: "Port Harcourt", city: "", lat: 4.815, lng: 7.05 },
  { id: "enugu", name: "Enugu", city: "", lat: 6.459, lng: 7.548 },
  { id: "kano", name: "Kano", city: "", lat: 12.002, lng: 8.592 },
  { id: "agodi", name: "Agodi", city: "Ibadan", lat: 7.4043, lng: 3.9126, more: true },
  { id: "eleyele", name: "Eleyele", city: "Ibadan", lat: 7.4081, lng: 3.8606, more: true },
  { id: "mapo", name: "Mapo", city: "Ibadan", lat: 7.3762, lng: 3.8963, more: true },
  { id: "moniya", name: "Moniya", city: "Ibadan", lat: 7.5283, lng: 3.9119, more: true },
  { id: "apete", name: "Apete", city: "Ibadan", lat: 7.4492, lng: 3.8722, more: true },
  { id: "apata", name: "Apata", city: "Ibadan", lat: 7.3847, lng: 3.8261, more: true },
  { id: "iwo-road", name: "Iwo Road", city: "Ibadan", lat: 7.4035, lng: 3.9335, more: true },
  { id: "gbagi", name: "Gbagi", city: "Ibadan", lat: 7.3929, lng: 3.9558, more: true },
  { id: "alakia", name: "Alakia", city: "Ibadan", lat: 7.3908, lng: 3.9738, more: true },
  { id: "olodo", name: "Olodo", city: "Ibadan", lat: 7.4395, lng: 3.9686, more: true },
  { id: "mokola", name: "Mokola", city: "Ibadan", lat: 7.4018, lng: 3.8922, more: true },
  { id: "sango", name: "Sango", city: "Ibadan", lat: 7.4239, lng: 3.8991, more: true },
  { id: "elebu", name: "Elebu", city: "Ibadan", lat: 7.3559, lng: 3.8333, more: true },
  { id: "odo-ona", name: "Odo Ona", city: "Ibadan", lat: 7.2939, lng: 3.8666, more: true },
  { id: "lagos-island", name: "Lagos Island", city: "Lagos", lat: 6.4546, lng: 3.3897, more: true },
  { id: "oshodi", name: "Oshodi", city: "Lagos", lat: 6.557, lng: 3.3494, more: true },
  { id: "epe", name: "Epe", city: "Lagos", lat: 6.5857, lng: 3.9756, more: true },
]

/** The card's colours. `light` text goes on the dark ones. */
export const THEMES = [
  { bg: "#3B55FF", tone: "#4F66FF", light: true, pill: "#FFFFFF", pillText: "#3B55FF" },
  { bg: "#6E0F2F", tone: "#7F1E40", light: true, pill: "#D7F64A", pillText: "#0B0B0C" },
  { bg: "#D7F64A", tone: "#CAEA38", light: false, pill: "#0B0B0C", pillText: "#FFFFFF" },
  { bg: "#C9D2FF", tone: "#B9C4FF", light: false, pill: "#0B0B0C", pillText: "#FFFFFF" },
  { bg: "#100A30", tone: "#1D1550", light: true, pill: "#D7F64A", pillText: "#0B0B0C" },
  { bg: "#FFFFFF", tone: "#EEF0FF", light: false, pill: "#3B55FF", pillText: "#FFFFFF" },
] as const
export const BACKDROPS = 5

// A body that would vanish into its own background never gets it.
const CLASH: Partial<Record<BodyId, number[]>> = {
  zobo: [1], suya: [1], yam: [1], amala: [4, 1, 5], coconut: [1], gele: [1], pepper: [1], gen: [1], torch: [4, 0], water: [5],
  slippers: [5], chinchin: [5], drum: [5], umbrella: [5, 0], jollof: [5, 0],
}

export type Card = { pattern: number; title: number; word: number; thing: number; look: Omit<Look, "body">; theme: number; backdrop: number; place: number | null }

const pick = (n: number) => {
  const a = new Uint32Array(1)
  crypto.getRandomValues(a)
  return a[0] % n
}
const chance = (percent: number) => pick(100) < percent

export const nameOf = (c: Card) => PATTERNS[c.pattern].make(WORDS[c.word], TITLES[c.title].t, THINGS[c.thing].name, THINGS[c.thing].many ?? THINGS[c.thing].name)
export const lookOf = (c: Card): Look => ({ ...c.look, body: THINGS[c.thing].id })
export const placeOf = (c: Card): Place | null => (c.place === null ? null : (PLACES[c.place] ?? null))
export const placeLine = (p: Place | null) => (p ? (p.city ? `${p.name}, ${p.city}` : p.name) : "")

/** A new card. `seen` = things this visitor already had, so "another one" is really another. */
export function makeCard(place: number | null, seen: number[] = []): Card {
  const fresh = THINGS.map((_, i) => i).filter((i) => !seen.includes(i))
  const thing = fresh.length ? fresh[pick(fresh.length)] : pick(THINGS.length)
  // Mostly "Minister of Puff Puff" and "Puff Puff Inspector"; the odd ones stay a surprise.
  const roll = pick(100)
  const pattern = roll < 46 ? 0 : roll < 76 ? 1 : roll < 84 ? 5 : roll < 88 ? 3 : roll < 92 ? 4 : roll < 95 ? 6 : roll < 98 ? 2 : 7
  const title = PATTERNS[pattern].title ? pick(TITLES.length) : 0
  let word = PATTERNS[pattern].word && chance(46) ? 1 + pick(WORDS.length - 1) : 0
  // Five words is the most that still reads at a glance on a status.
  if (PATTERNS[pattern].make(WORDS[word], TITLES[title].t, THINGS[thing].name, THINGS[thing].name).split(" ").length > 5) word = 0
  const clash = CLASH[THINGS[thing].id] ?? []
  const themes = THEMES.map((_, i) => i).filter((i) => !clash.includes(i))
  const theme = themes[pick(themes.length)]
  const suits = PATTERNS[pattern].title ? TITLES[title] : { t: "" }
  let hat = suits.hat !== undefined && chance(85) ? suits.hat : chance(62) ? 1 + pick(COUNTS.hats - 1) : 0
  // Lime hats vanish on lime, and the white one on white.
  if ((theme === 2 && (hat === 8 || hat === 11)) || (theme === 5 && hat === 7)) hat = 3
  const prop = suits.prop !== undefined && chance(85) ? suits.prop : chance(50) ? 1 + pick(COUNTS.props - 1) : 0
  return {
    pattern, title, word, thing, theme, place,
    backdrop: pick(BACKDROPS),
    look: { eyes: pick(COUNTS.eyes), mouth: pick(COUNTS.mouths), hat, prop, pose: pick(COUNTS.poses), shoes: pick(COUNTS.shoes), cheeks: chance(55) },
  }
}

// ── Short codes for links: one card in 15 letters and numbers ───────────────
const D = "0123456789abcdefghijklmnopqrstuvwxyz"
const VERSION = "a"
const sizes = () => [PATTERNS.length, TITLES.length, WORDS.length, THINGS.length, COUNTS.eyes, COUNTS.mouths, COUNTS.hats, COUNTS.props, COUNTS.poses * COUNTS.shoes * 2, THEMES.length, BACKDROPS, PLACES.length + 1]

export function encode(c: Card): string {
  const { eyes, mouth, hat, prop, pose, shoes, cheeks } = c.look
  const v = [c.pattern, c.title, c.word, c.thing, eyes, mouth, hat, prop, (pose * COUNTS.shoes + shoes) * 2 + (cheeks ? 1 : 0), c.theme, c.backdrop, c.place === null ? 0 : c.place + 1]
  // Titles and places outgrew one character, so they take two.
  return VERSION + v.map((n, i) => (i === 1 || i === 11 ? D[Math.floor(n / 36)] + D[n % 36] : D[n])).join("")
}

export function decode(code: string): Card | null {
  if (!/^a[0-9a-z]{14}$/.test(code)) return null
  const s = code.slice(1)
  const n = (i: number) => D.indexOf(s[i])
  const v = [n(0), n(1) * 36 + n(2), ...Array.from({ length: 9 }, (_, i) => n(i + 3)), n(12) * 36 + n(13)]
  if (sizes().some((max, i) => v[i] >= max)) return null
  const [pattern, title, word, thing, eyes, mouth, hat, prop, mix, theme, backdrop, place] = v
  // Parts a pattern does not use are always 0, so one card has one link.
  if ((!PATTERNS[pattern].title && title) || (!PATTERNS[pattern].word && word)) return null
  return {
    pattern, title, word, thing, theme, backdrop, place: place ? place - 1 : null,
    look: { eyes, mouth, hat, prop, pose: Math.floor(mix / 2 / COUNTS.shoes), shoes: Math.floor(mix / 2) % COUNTS.shoes, cheeks: mix % 2 === 1 },
  }
}

/** How many different names and characters the lists can make. */
export function howMany() {
  const things = THINGS.length
  const names = PATTERNS.reduce((n, q) => n + (q.title ? TITLES.length : 1) * (q.word ? WORDS.length : 1) * things, 0)
  const hats = Object.values(BODIES).reduce((n, b) => n + ("noHat" in b && b.noHat ? 1 : COUNTS.hats), 0)
  const characters = hats * COUNTS.eyes * COUNTS.mouths * COUNTS.props * COUNTS.poses * COUNTS.shoes * 2
  return { names, characters }
}
