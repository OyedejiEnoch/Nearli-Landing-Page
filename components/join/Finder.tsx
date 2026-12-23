"use client"

import { useRef, useState } from "react"

import { track } from "@/lib/join/track"
import type { Group, NearResult } from "@/lib/join/near"
import { TrackedLink } from "./TrackedLink"

type Area = { id: string; name: string; lat: number; lng: number }
type Place = { id: string; name: string; lat: number; lng: number }

const chip =
  "inline-flex min-h-11 shrink-0 items-center rounded-full px-4 text-[15px] font-semibold transition-[background-color,color,transform] duration-150 ease-out active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#3B55FF]"

export function Finder({
  areas,
  groups,
  first,
  storeUrl,
  query,
  webUrl,
}: {
  areas: Area[]
  groups: { id: Group; label: string }[]
  first: NearResult | null
  storeUrl: string
  query: string
  webUrl: string
}) {
  const [place, setPlace] = useState<Place>(areas[0])
  const [group, setGroup] = useState<Group>("all")
  const [near, setNear] = useState<NearResult | null>(first)
  const [state, setState] = useState<"idle" | "loading" | "locating">("idle")
  const [note, setNote] = useState("")
  // Only the newest answer may be shown, however slowly an older one arrives.
  const latest = useRef(0)

  async function load(to: Place, type: Group) {
    const mine = ++latest.current
    setPlace(to)
    setGroup(type)
    setNote("")
    setState("loading")
    let result: NearResult | null = null
    try {
      const res = await fetch("/api/near", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ lat: to.lat, lng: to.lng, group: type }),
      })
      if (res.ok) result = (await res.json()) as NearResult
    } catch {
      // Shown below as "couldn't load".
    }
    if (mine !== latest.current) return
    setNear(result)
    setState("idle")
  }

  function locate() {
    if (!navigator.geolocation) return setNote("This browser can’t share your location. Pick an area instead.")
    setNote("")
    setState("locating")
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        track("join_area_chosen", { area: "my_location" })
        void load({ id: "me", name: "you", lat: coords.latitude, lng: coords.longitude }, group)
      },
      () => {
        setState("idle")
        setNote("We couldn’t get your location. Pick an area instead.")
      },
      { timeout: 9000, maximumAge: 300_000 },
    )
  }

  const busy = state === "loading"
  const count = near?.total ?? 0
  const where = place.id === "me" ? "you" : place.name

  return (
    <div>
      <fieldset className="min-w-0">
        <legend className="text-[15px] font-semibold text-[#62636B]">Where are you?</legend>
        <div className="mt-2.5 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={locate}
            disabled={state === "locating"}
            className={`${chip} gap-1.5 ${place.id === "me" ? "bg-[#3B55FF] text-white" : "bg-[#EEF0FF] text-[#2D43E8]"}`}
            aria-pressed={place.id === "me"}
          >
            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.200" strokeLinejoin="round" aria-hidden="true">
              <path d="M20 4 3.500 11l7 2.500L13 20.500z" />
            </svg>
            {state === "locating" ? "Finding you…" : "Use my location"}
          </button>
          {areas.map((a) => (
            <button
              key={a.id}
              type="button"
              aria-pressed={place.id === a.id}
              onClick={() => {
                track("join_area_chosen", { area: a.id })
                void load(a, group)
              }}
              className={`${chip} ${place.id === a.id ? "bg-[#3B55FF] text-white" : "bg-[#F1F1F4] text-[#0B0B0C]"}`}
            >
              {a.name}
            </button>
          ))}
        </div>
        {note ? <p role="status" className="mt-2.5 text-[15px] text-[#62636B]">{note}</p> : null}
      </fieldset>

      <fieldset className="mt-6 min-w-0">
        <legend className="text-[15px] font-semibold text-[#62636B]">What do you need?</legend>
        <div className="mt-2.5 flex flex-wrap gap-2">
          {groups.map((g) => (
            <button
              key={g.id}
              type="button"
              aria-pressed={group === g.id}
              onClick={() => {
                track("join_type_chosen", { type: g.id })
                void load(place, g.id)
              }}
              className={`${chip} ${group === g.id ? "bg-[#0B0B0C] text-white" : "bg-[#F1F1F4] text-[#0B0B0C]"}`}
            >
              {g.label}
            </button>
          ))}
        </div>
      </fieldset>

      <div className="mt-7" aria-busy={busy}>
        <h3 aria-live="polite" className="text-balance text-[22px] font-bold leading-tight tracking-[-0.02em]">
          {busy
            ? "Looking around…"
            : !near
              ? "We couldn’t load the list"
              : count === 0
                ? `Nothing like that near ${where} yet`
                : `${count} ${count === 1 ? "business" : "businesses"} within ${near.radiusKm} km of ${where}`}
        </h3>

        {!busy && near && count > 0 ? (
          <ul className="mt-4 grid grid-cols-2 gap-x-3 gap-y-5">
            {near.items.map((s) => (
              <li key={s.slug}>
                <TrackedLink
                  event="join_business_opened"
                  place="finder"
                  href={`${storeUrl}${encodeURIComponent(s.slug)}${query ? `?${query}` : ""}`}
                  className="group block rounded-[24px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#3B55FF]"
                >
                  <span className="relative block aspect-square overflow-hidden rounded-[24px] bg-[#EEF0FF]">
                    {s.image ? (
                      // eslint-disable-next-line @next/next/no-img-element -- already sized by the image host
                      <img src={s.image} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover transition-transform duration-300 ease-out group-active:scale-[0.98]" />
                    ) : (
                      <span aria-hidden="true" className="flex h-full items-center justify-center font-[family-name:var(--font-bricolage)] text-6xl font-extrabold text-[#3B55FF]">
                        {s.name.charAt(0).toUpperCase()}
                      </span>
                    )}
                    <span className="absolute bottom-2.5 left-2.5 rounded-full bg-[#0B0B0C]/80 px-2.5 py-1 text-[13px] font-semibold text-white">
                      {s.km.toFixed(1)} km
                    </span>
                  </span>
                  <span className="mt-2 block truncate text-[16px] font-semibold">{s.name}</span>
                  <span className="block truncate text-[14px] text-[#62636B]">{s.category}</span>
                </TrackedLink>
              </li>
            ))}
          </ul>
        ) : null}

        {busy ? (
          <div aria-hidden="true" className="mt-4 grid grid-cols-2 gap-x-3 gap-y-5">
            {[0, 1, 2, 3].map((i) => (
              <div key={i}>
                <div className="aspect-square animate-pulse rounded-[24px] bg-[#EDEDF1] motion-reduce:animate-none" />
                <div className="mt-3 h-4 w-3/4 rounded-full bg-[#EDEDF1]" />
              </div>
            ))}
          </div>
        ) : null}

        {!busy && near && count === 0 ? (
          <p className="mt-2 text-[16px] leading-normal text-[#62636B]">Try “Anything”, or ask on WhatsApp below.</p>
        ) : null}
        {!busy && !near ? (
          <button type="button" onClick={() => load(place, group)} className={`${chip} mt-3 bg-[#F1F1F4]`}>
            Try again
          </button>
        ) : null}

        <TrackedLink
          event="join_web_app_tapped"
          place="finder"
          href={webUrl}
          className="mt-6 flex min-h-14 items-center justify-center rounded-full bg-[#3B55FF] px-6 text-[17px] font-bold text-white transition-transform duration-150 ease-out active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#3B55FF]"
        >
          See everyone on Ahiver
        </TrackedLink>
        <p className="mt-2.5 text-center text-[14px] text-[#62636B]">Opens here in your browser. No download.</p>
      </div>
    </div>
  )
}
