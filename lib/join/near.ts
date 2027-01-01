// Real businesses near a point, for ahiver.com/join. Runs on the server only:
// the public feed carries fields a visitor should never receive (owner ids,
// emails, plans), so the browser gets just what the page shows.
const API = "https://storefrontapi-gateway-production.up.railway.app/store/api/feed/stores"

export type Group = "all" | "fashion" | "food" | "beauty" | "services"

export const GROUPS: { id: Group; label: string; categories: string[] }[] = [
  { id: "all", label: "Anything", categories: [] },
  { id: "fashion", label: "Clothes and tailors", categories: ["Fashion", "Tailoring"] },
  { id: "food", label: "Food and cakes", categories: ["Food & Beverages", "Restaurants"] },
  { id: "beauty", label: "Hair and beauty", categories: ["Beauty & Health", "Barbing"] },
  { id: "services", label: "Services", categories: ["Services"] },
]

/** Centres of Ibadan areas people know by name. */
export const AREAS = [
  { id: "bodija", name: "Bodija", lat: 7.424, lng: 3.908 },
  { id: "akobo", name: "Akobo", lat: 7.431, lng: 3.942 },
  { id: "ring-road", name: "Ring Road", lat: 7.363, lng: 3.872 },
  { id: "challenge", name: "Challenge", lat: 7.346, lng: 3.88 },
  { id: "agbowo", name: "Agbowo, UI", lat: 7.443, lng: 3.908 },
  { id: "dugbe", name: "Dugbe", lat: 7.388, lng: 3.879 },
  { id: "oluyole", name: "Oluyole", lat: 7.36, lng: 3.855 },
  { id: "ojoo", name: "Ojoo", lat: 7.468, lng: 3.914 },
] as const

export type NearItem = { slug: string; name: string; category: string; km: number; image: string | null }
export type NearResult = { total: number; radiusKm: number; items: NearItem[] }

/** Businesses whose first photo is clear, checked by eye on 1 January 2027. They lead
 * the list so a stranger's first look is a good one; distances are never changed.
 * Everyone else still shows after them. Add a slug when its photos get better. */
const CLEAR_PHOTOS = new Set([
  "jays-fashion", "jupilo-fashion", "kicks-wey-no-go-far", "macs-collection", "mide-atelier", "quality-fits-and-jerseys",
  "riams-collection", "styled-by-troy", "sweg-expressions", "tenteen-crochets", "zabinahs-dainty-store",
  "annarose", "nice-clothing-and-dresses", "threaded-by-tife",
  "ayoz-confectionery-bliss", "dolive-treats", "ella-maceta", "fidmore",
  "alexandra-barbing-salon", "de-lights-touch-hair-care", "kate-optical-world", "laras-beauty-oasis",
  "ashi-bodija-enterprise",
])

type FeedStore = {
  name?: string
  slug?: string
  category?: string
  distanceKm?: number
  isDummy?: boolean
  productCount?: number
  banner?: { url?: string }
  previewProducts?: { image?: string }[]
}

const SHOWN = 4

async function read<T>(path: string, params: Record<string, string>): Promise<T> {
  const res = await fetch(`${API}/${path}?${new URLSearchParams(params)}`, {
    next: { revalidate: 900 },
    signal: AbortSignal.timeout(7000),
  })
  if (!res.ok) throw new Error(`feed ${path} ${res.status}`)
  return res.json() as Promise<T>
}

const photo = (s: FeedStore) => {
  const url = s.previewProducts?.find((p) => p.image)?.image ?? s.banner?.url
  if (!url) return null
  return url.startsWith("https://ik.imagekit.io/") ? `${url}${url.includes("?") ? "&" : "?"}tr=w-420,h-420,fo-auto,q-70` : url
}

async function within(lat: number, lng: number, group: Group, radiusKm: number): Promise<NearResult> {
  const at = { lat: String(lat), lng: String(lng), radius: String(radiusKm) }
  const wanted = GROUPS.find((g) => g.id === group)?.categories ?? []
  const [counts, ...pages] = await Promise.all([
    read<{ categories?: { category: string; count: number }[] }>("categories", at),
    ...(wanted.length ? wanted : [""]).map((category) =>
      read<{ stores?: FeedStore[] }>("scrolling", {
        ...at,
        page: "1",
        limit: "50",
        order: "distance",
        ...(category ? { category } : {}),
      }),
    ),
  ])
  const total = (counts.categories ?? [])
    .filter((c) => !wanted.length || wanted.includes(c.category))
    .reduce((n, c) => n + c.count, 0)
  const stores = pages
    .flatMap((p) => p.stores ?? [])
    .filter((s) => s.name && s.slug && !s.isDummy && typeof s.distanceKm === "number")
    .map((s) => ({
      item: { slug: s.slug!, name: s.name!.trim(), category: s.category ?? "", km: s.distanceKm!, image: photo(s) },
      products: s.productCount ?? 0,
    }))
    .sort((a, b) => a.item.km - b.item.km)
  // Nearest first, among pages with a clear photo and something to look at; the rest fill gaps.
  const full = (s: (typeof stores)[number]) =>
    s.item.image ? (CLEAR_PHOTOS.has(s.item.slug) && s.products ? 0 : s.products >= 3 ? 1 : 2) : 3
  const byClose = (a: (typeof stores)[number], b: (typeof stores)[number]) => a.item.km - b.item.km
  const ranked = [...stores].sort((a, b) => full(a) - full(b) || byClose(a, b))
  // "Anything" opens with one business of each kind, so the range is clear at a glance,
  // and "Clothes and tailors" keeps two places for tailors with something to show.
  const first =
    group === "all"
      ? GROUPS.filter((g) => g.categories.length).flatMap((g) => ranked.find((s) => g.categories.includes(s.item.category)) ?? [])
      : group === "fashion"
        ? ranked.filter((s) => s.item.category === "Tailoring" && full(s) < 2).slice(0, 2)
        : []
  // Clear photos lead, then the rest, each nearest first.
  const items = [...new Set([...first, ...ranked])]
    .slice(0, SHOWN)
    .sort((a, b) => Math.min(full(a), 1) - Math.min(full(b), 1) || byClose(a, b))
    .map((s) => s.item)
  return { total: Math.max(total, items.length), radiusKm, items }
}

/** Looks within 6 km, then 20 km if there is nothing closer. Null = the list can't be reached. */
export async function getNear(lat: number, lng: number, group: Group): Promise<NearResult | null> {
  try {
    const close = await within(lat, lng, group, 6)
    return close.total ? close : await within(lat, lng, group, 20)
  } catch (e) {
    console.error("[join] businesses near failed:", e instanceof Error ? e.message : e)
    return null
  }
}
