// Every way out of ahiver.com/join. Campaign tags travel with the visitor, so
// an ad can be judged by what people did and not only by its clicks.
import { buyerAiLink } from "@/lib/buyer-ai"
import { getLinkDestination, WEB_APP_URL } from "@/lib/getLink"

const SELL_URL = "https://seller.ahiver.com/register"

const TAGS = /^(utm_[a-z]+|fbclid|gclid|ttclid)$/

export function pickTags(params: Record<string, string | string[] | undefined>): URLSearchParams {
  const tags = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    const v = Array.isArray(value) ? value[0] : value
    if (v && TAGS.test(key)) tags.set(key, v.slice(0, 200))
  }
  return tags
}

export function joinLinks(tags: URLSearchParams) {
  const q = tags.toString()
  return {
    ios: getLinkDestination("iPhone", tags),
    android: getLinkDestination("Android", tags),
    web: getLinkDestination("", tags),
    get: q ? `/get?${q}` : "/get",
    store: `${WEB_APP_URL}store/`,
    sell: q ? `${SELL_URL}?${q}` : SELL_URL,
    query: q,
  }
}

const INVITE = /^https:\/\/(chat\.whatsapp\.com|(www\.)?whatsapp\.com\/channel)\/[\w-]+/

/** Where people who are LOOKING for a business go: their own group once
 * WHATSAPP_COMMUNITY_URL is set, and until then Ahiver's WhatsApp assistant. */
export function whatsapp(): { href: string; community: boolean } {
  const url = process.env.WHATSAPP_COMMUNITY_URL?.trim() ?? ""
  return INVITE.test(url) ? { href: url, community: true } : { href: buyerAiLink.href, community: false }
}

// "Ahiver Community" on WhatsApp is the BUSINESS OWNERS' group (founder, 23 Dec
// 2026): never send buyers there. WHATSAPP_OWNERS_URL replaces it when it fills up.
const OWNERS_GROUP = "https://chat.whatsapp.com/HstWbvHaHcDBWlCdSkg1KR"

export function ownersGroup(): string {
  const url = process.env.WHATSAPP_OWNERS_URL?.trim() ?? ""
  return INVITE.test(url) ? url : OWNERS_GROUP
}
