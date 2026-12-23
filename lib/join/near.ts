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
  // Nearest first, among pages with something to look at; the rest only fill gaps.
  const full = (s: (typeof stores)[number]) => (s.item.image ? (s.products >= 3 ? 0 : 1) : 2)
  const ranked = [...stores].sort((a, b) => full(a) - full(b) || a.item.km - b.item.km).map((s) => s.item)
  // "Anything" opens with one business of each kind, so the range is clear at a glance.
  const oneEach = wanted.length
    ? []
    : GROUPS.filter((g) => g.categories.length).flatMap((g) => ranked.find((s) => g.categories.includes(s.category)) ?? [])
  const items = [...new Set([...oneEach, ...ranked])].slice(0, SHOWN).sort((a, b) => a.km - b.km)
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
