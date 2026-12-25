"use client"

// Counts what visitors do on /join and /name. No cookies and nothing stored on the phone:
// the id lives only as long as the page. Sends nothing until a key is set.
const KEY = process.env.NEXT_PUBLIC_POSTHOG_KEY
const HOST = process.env.NEXT_PUBLIC_POSTHOG_HOST || "https://eu.i.posthog.com"

let id = ""

export type JoinEvent =
  | "join_viewed"
  | "join_area_chosen"
  | "join_type_chosen"
  | "join_business_opened"
  | "join_app_store_tapped"
  | "join_play_store_tapped"
  | "join_get_app_tapped"
  | "join_web_app_tapped"
  | "join_whatsapp_tapped"
  | "join_sell_tapped"
  | "join_owners_group_tapped"
  | "name_viewed"
  | "name_friend_viewed"
  | "name_made"
  | "name_another"
  | "name_post_tapped"
  | "name_posted"
  | "name_saved"
  | "name_business_opened"
  | "name_get_app_tapped"
  | "name_web_app_tapped"

export function track(event: JoinEvent, properties: Record<string, string | number | boolean> = {}) {
  if (!KEY || typeof window === "undefined") return
  id ||= crypto.randomUUID?.() ?? String(Math.random()).slice(2)
  const tags = Object.fromEntries([...new URLSearchParams(location.search)].filter(([k]) => /^utm_[a-z]+$/.test(k)))
  const body = JSON.stringify({
    api_key: KEY,
    event,
    distinct_id: id,
    properties: { ...tags, ...properties, $process_person_profile: false, $geoip_disable: true },
  })
  // Leaving the page must not lose the tap that caused it.
  fetch(`${HOST}/i/v0/e/`, { method: "POST", body, keepalive: true, headers: { "Content-Type": "application/json" } }).catch(() => {})
}
