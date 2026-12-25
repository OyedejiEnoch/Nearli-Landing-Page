"use client"

import { useEffect, useRef, useState } from "react"

import { WhatsappIcon } from "@/components/join/Icons"
import { TrackedLink } from "@/components/join/TrackedLink"
import type { NearResult } from "@/lib/join/near"
import { track } from "@/lib/join/track"
import { cardFile, loadFonts } from "@/lib/name/draw"
import { decode, encode, makeCard, nameOf, PLACES, THINGS, type Card } from "@/lib/name/engine"
import { StreetCard } from "./StreetCard"

const CITIES = ["Ibadan", "Lagos", "More"] as const
type City = (typeof CITIES)[number]
const cityOf = (i: number): City => (PLACES[i].city === "Ibadan" || PLACES[i].city === "Lagos" ? (PLACES[i].city as City) : "More")

const focus = "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#3B55FF]"
const chip = `inline-flex min-h-11 items-center rounded-full px-4 text-[15px] font-semibold transition-[background-color,color,transform] duration-150 ease-out active:scale-[0.97] ${focus}`
const big = `flex min-h-[58px] items-center justify-center gap-2.5 rounded-full px-5 text-[17px] font-bold transition-transform duration-150 ease-out active:scale-[0.98] ${focus}`
const h2 = "font-[family-name:var(--font-bricolage)] font-extrabold tracking-[-0.035em] text-balance"

const wait = (ms: number) => new Promise((done) => setTimeout(done, ms))
const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches

const NEAR: Record<string, string> = { food: "Food", fashion: "Clothes and tailors", all: "Businesses" }

type Props = { friend: Card | null; samples: Card[]; storeUrl: string; webUrl: string; getUrl: string; query: string }

export function StreetName({ friend, samples, storeUrl, webUrl, getUrl, query }: Props) {
  const [place, setPlace] = useState<number | null>(null)
  const [city, setCity] = useState<City>("Ibadan")
  const [allAreas, setAllAreas] = useState(false)
  const [card, setCard] = useState<Card | null>(null)
  const [rolling, setRolling] = useState(false)
  const [near, setNear] = useState<{ result: NearResult | null; kind: string } | "loading" | null>(null)
  const [sheet, setSheet] = useState<string | null>(null)
  const [note, setNote] = useState("")
  const file = useRef<{ code: string; file: File } | null>(null)
  const seen = useRef<number[]>([])
  const run = useRef(0)
  const top = useRef<HTMLDivElement>(null)

  useEffect(() => {
    track(friend ? "name_friend_viewed" : "name_viewed")
    // Phones often reload the page after sharing: the visitor's own card is kept
    // in the address, and nowhere else.
    const mine = decode(location.hash.replace(/^#my-/, ""))
    if (location.hash.startsWith("#my-") && mine) {
      show(mine)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once, on arrival
  }, [])

  function show(next: Card) {
    setCard(next)
    if (next.place !== null) {
      setPlace(next.place)
      setCity(cityOf(next.place))
    }
    seen.current = [...seen.current, next.thing].slice(-18)
    history.replaceState(null, "", `${location.pathname}${location.search}#my-${encode(next)}`)
    void prepare(next)
    void look(next)
  }

  /** The picture is made as soon as the card is: sharing must follow the tap at once. */
  async function prepare(next: Card) {
    file.current = null
    try {
      const code = encode(next)
      const made = await cardFile(next, await loadFonts())
      file.current = { code, file: made }
    } catch {
      // Posting then falls back to the link alone.
    }
  }

  async function look(next: Card) {
    const at = next.place === null ? null : PLACES[next.place]
    if (!at) return setNear(null)
    const mine = run.current
    const ask = async (group: string) => {
      const res = await fetch("/api/near", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ lat: at.lat, lng: at.lng, group }) })
      return res.ok ? ((await res.json()) as NearResult) : null
    }
    setNear("loading")
    let kind: string = THINGS[next.thing].kind
    let result: NearResult | null = null
    try {
      result = await ask(kind)
      if (kind !== "all" && result && !result.items.length) {
        kind = "all"
        result = await ask(kind)
      }
    } catch {
      // The list is an extra: without it the card still works.
    }
    if (mine === run.current) setNear({ result, kind })
  }

  async function roll(event: "name_made" | "name_another") {
    if (rolling) return
    const mine = ++run.current
    setRolling(true)
    setNote("")
    setSheet(null)
    const next = makeCard(place, seen.current)
    if (!calm()) {
      for (const ms of [90, 100, 120, 150, 190, 240]) {
        setCard(makeCard(place))
        if (event === "name_made" && ms === 90) requestAnimationFrame(() => top.current?.scrollIntoView({ block: "start" }))
        await wait(ms)
        if (mine !== run.current) return
      }
    }
    show(next)
    setRolling(false)
    track(event, { thing: THINGS[next.thing].id, area: next.place === null ? "none" : PLACES[next.place].id })
    if (event === "name_made") top.current?.scrollIntoView({ block: "start" })
  }

  const linkFor = (c: Card) => `https://ahiver.com/name/${encode(c)}`
  const words = (c: Card) => `My street name is ${nameOf(c)} 😂 What’s yours? ${linkFor(c)}`

  async function post() {
    if (!card || rolling) return
    track("name_post_tapped", { thing: THINGS[card.thing].id })
    const ready = file.current?.code === encode(card) ? file.current.file : null
    const text = words(card)
    if (ready && navigator.canShare?.({ files: [ready] })) {
      try {
        await navigator.share({ files: [ready], text })
        track("name_posted", { thing: THINGS[card.thing].id })
        return
      } catch (e) {
        // They closed the phone's own share box: nothing went wrong.
        if (e instanceof Error && e.name === "AbortError") return
      }
    }
    // Browsers inside other apps often can't share a picture.
    try {
      const picture = ready ?? (await cardFile(card, await loadFonts()))
      setSheet(URL.createObjectURL(picture))
    } catch {
      setNote("We couldn’t make the picture. Please try again.")
    }
  }

  async function copy() {
    if (!card) return
    try {
      await navigator.clipboard.writeText(words(card))
      setNote("Copied. Paste it with your picture.")
    } catch {
      setNote("Your browser didn’t allow copying.")
    }
  }

  function closeSheet() {
    if (sheet) URL.revokeObjectURL(sheet)
    setSheet(null)
    setNote("")
  }

  const areas = PLACES.map((p, i) => ({ ...p, i })).filter(({ i }) => cityOf(i) === city)
  const hidden = areas.filter((a) => a.more && a.i !== place).length
  const at = card && card.place !== null ? PLACES[card.place] : null

  return (
    <div ref={top} className="scroll-mt-2">
      {card ? (
        <section aria-labelledby="mine" className="mx-auto max-w-[26rem] px-4 pb-10 pt-1">
          <h1 id="mine" className={`${h2} text-center text-[30px] leading-[1.05]`} aria-live="polite">
            {rolling ? "Asking the street…" : "The street has spoken"}
          </h1>
          <p className="sr-only" aria-live="polite">{rolling ? "" : `Your street name is ${nameOf(card)}`}</p>
          <div className="mx-auto mt-4 w-[min(76vw,19rem)] overflow-hidden rounded-[30px] shadow-[0_34px_60px_-30px_rgba(11,11,40,0.6),0_0_0_1px_rgba(11,11,40,0.07)] [@media(max-height:700px)]:w-[min(62vw,16rem)]">
            <StreetCard card={card} />
          </div>
          <div className="mt-5 flex gap-2.5">
            <button type="button" onClick={post} disabled={rolling} className={`${big} flex-1 bg-[#3B55FF] text-white disabled:opacity-60`}>
              <WhatsappIcon size={23} />
              Post on my status
            </button>
          </div>
          <button type="button" onClick={() => roll("name_another")} disabled={rolling} className={`${big} mt-2.5 w-full bg-[#F1F1F4] text-[#0B0B0C] disabled:opacity-60`}>
            <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="#3B55FF" strokeWidth="2.200" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M4 8h3c5 0 5 8 10 8h3M4 16h3c5 0 5-8 10-8h3M17.500 5l3 3-3 3M17.500 13l3 3-3 3" />
            </svg>
            Give me another one
          </button>
          {note && !sheet ? <p role="status" className="mt-3 text-center text-[15px] text-[#62636B]">{note}</p> : null}

          {at && near ? (
            <div className="mt-9" aria-busy={near === "loading"}>
              {near === "loading" ? (
                <p className="text-[16px] text-[#62636B]">Looking around {at.name}…</p>
              ) : near.result && near.result.items.length ? (
                <>
                  <h2 className={`${h2} text-[27px] leading-[1.05]`}>{NEAR[near.kind]} near {at.name}</h2>
                  <p className="mt-1.5 text-[16px] text-[#62636B]">
                    {near.result.total} real {near.result.total === 1 ? "business" : "businesses"} within {near.result.radiusKm} km, on Ahiver.
                  </p>
                  <ul className="mt-3">
                    {near.result.items.slice(0, 3).map((s) => (
                      <li key={s.slug} className="border-t border-[#ECECF0] first:border-0">
                        <TrackedLink event="name_business_opened" place="card" href={`${storeUrl}${encodeURIComponent(s.slug)}${query ? `?${query}` : ""}`} className={`flex items-center gap-3.5 rounded-2xl py-2.5 ${focus}`}>
                          <span className="flex h-[66px] w-[51px] shrink-0 items-center justify-center overflow-hidden rounded-b-[7px] rounded-t-[26px] bg-[#EEF0FF] font-[family-name:var(--font-bricolage)] text-[24px] font-extrabold text-[#3B55FF]">
                            {s.image ? (
                              // eslint-disable-next-line @next/next/no-img-element -- already sized by the image host
                              <img src={s.image} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover" />
                            ) : (
                              <span aria-hidden="true">{s.name.charAt(0).toUpperCase()}</span>
                            )}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-[17px] font-semibold">{s.name}</span>
                            <span className="block text-[15px] text-[#62636B]">{s.km.toFixed(1)} km away</span>
                          </span>
                          <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="#62636B" strokeWidth="2.200" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d="m9 6 6 6-6 6" /></svg>
                        </TrackedLink>
                      </li>
                    ))}
                  </ul>
                </>
              ) : near.result ? (
                <p className="text-[16px] leading-normal text-[#62636B]">No business near {at.name} is on Ahiver yet. Do you know one? Tell them.</p>
              ) : null}
            </div>
          ) : null}
        </section>
      ) : (
        <section aria-labelledby="ask" className="mx-auto max-w-[32rem] px-5 pb-10">
          {friend ? (
            <div className="flex items-start gap-4">
              <h1 id="ask" className={`${h2} min-w-0 flex-1 text-[clamp(2rem,9.4vw,2.9rem)] leading-[0.98]`}>
                Your friend is the {nameOf(friend)}. <span className="text-[#3B55FF]">Who are you?</span>
              </h1>
              <div className="w-[116px] shrink-0 rotate-[5deg] overflow-hidden rounded-[18px] shadow-[0_24px_40px_-20px_rgba(11,11,40,0.6),0_0_0_1px_rgba(11,11,40,0.07)] sm:w-[150px]">
                <StreetCard card={friend} />
              </div>
            </div>
          ) : (
            <>
              <h1 id="ask" className={`${h2} text-[clamp(2.7rem,13vw,4rem)] leading-[0.94]`}>What’s your street name?</h1>
              <div aria-hidden="true" className="relative mt-5 flex h-[232px] justify-center">
                {samples.map((s, i) => (
                  <div key={i} className={`absolute top-1 w-[122px] overflow-hidden rounded-[18px] shadow-[0_24px_40px_-20px_rgba(11,11,40,0.6)] ${["-translate-x-[104px] translate-y-3 -rotate-[8deg]", "z-10", "translate-x-[104px] translate-y-3 rotate-[8deg]"][i]}`}>
                    <StreetCard card={s} hidden />
                  </div>
                ))}
              </div>
            </>
          )}

          <fieldset className="mt-6 min-w-0">
            <legend className="text-[17px] font-semibold">Where is your area?</legend>
            <div className="mt-3 inline-flex rounded-full bg-[#F1F1F4] p-1">
              {CITIES.map((c) => (
                <button key={c} type="button" aria-pressed={city === c} onClick={() => setCity(c)} className={`min-h-11 rounded-full px-4 text-[15px] font-semibold transition-colors duration-150 ${focus} ${city === c ? "bg-[#0B0B0C] text-white" : "text-[#62636B]"}`}>
                  {c}
                </button>
              ))}
            </div>
            <div className="mt-3 flex flex-wrap gap-2">
              {areas.filter((a) => allAreas || !a.more || a.i === place).map(({ i, id, name }) => (
                <button key={id} type="button" aria-pressed={place === i} onClick={() => setPlace(place === i ? null : i)} className={`${chip} ${place === i ? "bg-[#3B55FF] text-white" : "bg-[#F1F1F4] text-[#0B0B0C]"}`}>
                  {name}
                </button>
              ))}
              {hidden && !allAreas ? (
                <button type="button" onClick={() => setAllAreas(true)} className={`${chip} bg-white text-[#2D43E8] shadow-[inset_0_0_0_1.5px_#D5DAFF]`}>
                  More areas
                </button>
              ) : null}
            </div>
          </fieldset>
          <button type="button" onClick={() => roll("name_made")} className={`${big} mt-6 w-full bg-[#3B55FF] text-white`}>
            Get my street name
          </button>
          <p className="mt-3 text-center text-[15px] text-[#62636B]">Free. No download, no sign up.</p>
        </section>
      )}

      <section aria-labelledby="what" className="mx-3 mb-3 overflow-hidden rounded-[32px] bg-[#0B0B0C] text-white sm:mx-auto sm:max-w-[32rem]">
        <div className="relative px-5 pb-5 pt-6">
          <svg aria-hidden="true" width="150" height="150" viewBox="0 0 100 100" fill="none" stroke="#3B55FF" strokeWidth="13" className="absolute -right-12 -top-12">
            <circle cx="50" cy="50" r="43.500" />
            <circle cx="50" cy="50" r="17.500" />
          </svg>
          <h2 id="what" className={`${h2} text-[27px] leading-none`}>What is Ahiver?</h2>
          <p className="mt-3 max-w-[15rem] text-[16px] leading-[1.45] text-white/85">It shows you the businesses around you: tailors, food, hair and more. You message them yourself.</p>
          <div className="mt-5 flex gap-2.5">
            <TrackedLink event="name_web_app_tapped" place="what" href={webUrl} className={`${big} min-h-[54px] flex-1 bg-[#3B55FF] px-3 text-[16px] text-white focus-visible:outline-white`}>
              See who is near
            </TrackedLink>
            <TrackedLink event="name_get_app_tapped" place="what" href={getUrl} className={`${big} min-h-[54px] bg-white/15 text-[16px] text-white focus-visible:outline-white`}>
              Get the app
            </TrackedLink>
          </div>
        </div>
      </section>

      {sheet && card ? <SaveSheet src={sheet} name={nameOf(card)} note={note} text={words(card)} onCopy={copy} onClose={closeSheet} /> : null}
    </div>
  )
}

function SaveSheet({ src, name, note, text, onCopy, onClose }: { src: string; name: string; note: string; text: string; onCopy: () => void; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    ref.current?.showModal()
  }, [])
  return (
    <dialog ref={ref} onClose={onClose} aria-labelledby="save" className="m-auto max-h-[100dvh] w-[min(100vw-24px,25rem)] overflow-y-auto rounded-[32px] bg-white p-5 text-[#0B0B0C] backdrop:bg-[#0B0B0C]/60">
      <div className="flex items-start justify-between gap-3">
        <h2 id="save" className={`${h2} text-[26px] leading-[1.05]`}>Save it, then post it</h2>
        <button type="button" onClick={() => ref.current?.close()} aria-label="Close" className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#F1F1F4] ${focus}`}>
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.400" strokeLinecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18" /></svg>
        </button>
      </div>
      <p className="mt-2 text-[16px] leading-normal text-[#62636B]">Tap Save, or press and hold the picture. Then add it to your status.</p>
      {/* eslint-disable-next-line @next/next/no-img-element -- made on this phone, so it can be pressed and saved */}
      <img src={src} alt={`Card: my street name is ${name}`} className="mx-auto mt-4 w-[200px] rounded-[22px] shadow-[0_0_0_1px_rgba(11,11,40,0.1)]" />
      <div className="mt-5 grid gap-2.5">
        <a href={src} download="my-street-name.png" onClick={() => track("name_saved")} className={`${big} bg-[#3B55FF] text-white`}>Save the picture</a>
        <button type="button" onClick={onCopy} className={`${big} bg-[#F1F1F4]`}>Copy the words and link</button>
        <a href={`https://wa.me/?text=${encodeURIComponent(text)}`} className={`${big} text-[16px] text-[#2D43E8]`}>Send the link on WhatsApp</a>
      </div>
      {note ? <p role="status" className="mt-2 text-center text-[15px] text-[#62636B]">{note}</p> : null}
    </dialog>
  )
}
