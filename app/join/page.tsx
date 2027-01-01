// ahiver.com/join: where ads send people. It answers "what is this?" first,
// shows real businesses near the visitor, and offers three ways in: the app,
// the web app, or WhatsApp. Business owners get their own part (#sell) and their
// own WhatsApp group. No site menu, so nothing leads away from those.
import type { Metadata } from "next"
import { headers } from "next/headers"
import Image from "next/image"
import Link from "next/link"

import { AppleIcon, PlayIcon, WhatsappIcon } from "@/components/join/Icons"
import { Finder } from "@/components/join/Finder"
import { StickyBar } from "@/components/join/StickyBar"
import { TrackedLink, TrackView } from "@/components/join/TrackedLink"
import AhiverLogo from "@/components/v4/AhiverLogo"
import { isAppleMobile } from "@/lib/getLink"
import { joinLinks, ownersGroup, pickTags, whatsapp } from "@/lib/join/links"
import { AREAS, getNear, GROUPS } from "@/lib/join/near"
import { SHARE_DESCRIPTION, SHARE_IMAGE, SHARE_TITLE } from "@/lib/share"

export const metadata: Metadata = {
  title: "Find businesses near you",
  description: "Tailors, food, hair, services: see who is near you, how far they are and what they sell. Free to use.",
  alternates: { canonical: "/join" },
  openGraph: { title: SHARE_TITLE, description: SHARE_DESCRIPTION, url: "/join", type: "website", images: [SHARE_IMAGE] },
  // An ad page: search visitors belong on the homepage.
  robots: { index: false, follow: true },
}

const h2 = "font-[family-name:var(--font-bricolage)] text-[clamp(2rem,8.4vw,3.25rem)] font-extrabold leading-[1.02] tracking-[-0.035em] text-balance"

function StoreButtons({ links, appleFirst, place, dark = false }: { links: { ios: string; android: string }; appleFirst: boolean; place: string; dark?: boolean }) {
  const base =
    "flex min-h-[60px] flex-1 items-center justify-center gap-2.5 rounded-[20px] px-3 text-left transition-transform duration-150 ease-out active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-4"
  const look = dark ? "bg-[#0B0B0C] text-white focus-visible:outline-[#0B0B0C]" : "bg-white text-[#0B0B0C] focus-visible:outline-white"
  const apple = (
    <TrackedLink key="ios" event="join_app_store_tapped" place={place} href={links.ios} className={`${base} ${look}`}>
      <AppleIcon size={27} />
      <span className="leading-none">
        <span className="block text-[12px] font-medium">Download on the</span>
        <span className="mt-1 block text-[17px] font-bold tracking-[-0.02em]">App Store</span>
      </span>
    </TrackedLink>
  )
  const play = (
    <TrackedLink key="play" event="join_play_store_tapped" place={place} href={links.android} className={`${base} ${look}`}>
      <PlayIcon size={25} />
      <span className="leading-none">
        <span className="block text-[12px] font-medium">Get it on</span>
        <span className="mt-1 block text-[17px] font-bold tracking-[-0.02em]">Google Play</span>
      </span>
    </TrackedLink>
  )
  return <div className="flex gap-2.5">{appleFirst ? [apple, play] : [play, apple]}</div>
}

const STEPS = [
  { t: "Say where you are", d: "Share your location or pick your area." },
  { t: "See who is close", d: "Nearest first, with photos and the distance." },
  { t: "Message them", d: "Ask the price and agree how to pay. Then go and get it." },
]

const OWNER_STEPS = ["Sign up with your email", "Add photos and prices of what you sell", "People near you find you and message you"]

const QUESTIONS = [
  { q: "Is it free?", a: "Yes. Looking around and messaging businesses costs you nothing." },
  { q: "Must I download the app?", a: "No. You can use Ahiver in your browser. The app can also tell you when a business replies." },
  { q: "Who do I pay?", a: "You pay the business directly, the way you both agree. Ahiver does not collect the money." },
  { q: "Is it only for Ibadan?", a: "Most of the businesses are in Ibadan and around Oyo State for now. A few are in Lagos and other states." },
]

export default async function JoinPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const [params, head, first] = await Promise.all([searchParams, headers(), getNear(AREAS[0].lat, AREAS[0].lng, "all")])
  const links = joinLinks(pickTags(params))
  const chat = whatsapp()
  const appleFirst = isAppleMobile(head.get("user-agent") ?? "")
  const chatLabel = chat.community ? "Join us on WhatsApp" : "Ask Ahiver on WhatsApp"
  const chips = first?.items.filter((s) => s.name.length <= 26).slice(0, 2) ?? []

  return (
    <main className="bg-white text-[#0B0B0C]">
      <TrackView />

      <div className="lg:grid lg:min-h-[100svh] lg:grid-cols-2">
        <section className="relative overflow-hidden bg-[#3B55FF] px-5 pb-[210px] pt-6 text-white sm:px-8 lg:sticky lg:top-0 lg:h-[100svh] lg:px-14 lg:pt-10">
          {/* Distance rings, with the visitor in the middle. */}
          <svg aria-hidden="true" viewBox="0 0 800 800" className="absolute bottom-[-400px] left-1/2 h-[800px] w-[800px] -translate-x-1/2 lg:bottom-[-420px] lg:h-[1000px] lg:w-[1000px]">
            {[110, 200, 290].map((r) => (
              <circle key={r} cx="400" cy="400" r={r} fill="none" stroke="#0B0B0C" strokeWidth="42" />
            ))}
            <circle cx="400" cy="400" r="34" fill="#fff" />
            <circle cx="400" cy="400" r="22" fill="#3B55FF" />
          </svg>

          <div id="join-top" className="relative z-10 mx-auto max-w-[34rem] lg:mx-0">
            <div className="flex items-center justify-between gap-3">
              <Link href="/" aria-label="Ahiver home" className="inline-flex min-h-11 items-center">
                <span className="rounded-full bg-white px-3.5 py-2 text-[#0B0B0C]"><AhiverLogo height={21} /></span>
              </Link>
              <a href="#sell" className="inline-flex min-h-11 items-center text-[15px] font-semibold underline decoration-white/50 underline-offset-4">
                Own a business?
              </a>
            </div>
            <h1 className="mt-5 font-[family-name:var(--font-bricolage)] text-[clamp(2.9rem,13.200vw,5.200rem)] font-extrabold leading-[0.95] tracking-[-0.045em] text-balance">
              Find a tailor, cake or barber <span className="text-[#CDF2B0]">near you</span>
            </h1>
            <p className="mt-4 max-w-[30rem] text-[17px] font-medium leading-[1.45] sm:text-xl">
              Ahiver shows you the businesses around you, how far they are and what they sell. Message them before you leave home.
            </p>
            <div className="mt-6 max-w-[27rem]">
              <StoreButtons links={links} appleFirst={appleFirst} place="hero" />
              <a href="#look" className="mt-3 flex min-h-11 items-center justify-center gap-1.5 text-[16px] font-semibold underline decoration-white/50 underline-offset-4 lg:hidden">
                Or look around first
              </a>
            </div>
          </div>

          {chips.length ? (
            <div aria-hidden="true" className="absolute inset-x-0 bottom-[46px] z-10 mx-auto h-[150px] max-w-[430px] lg:bottom-[110px] [@media(min-width:1024px)_and_(max-height:860px)]:hidden">
              {chips.map((s, i) => (
                <span
                  key={s.slug}
                  className={`absolute whitespace-nowrap rounded-full px-3.5 py-2 text-[14px] font-semibold shadow-[0_12px_26px_-12px_rgba(11,11,12,0.7)] ${i ? "bottom-1 right-4 bg-[#CDF2B0] text-[#100A30]" : "left-4 top-5 bg-white text-[#0B0B0C]"}`}
                >
                  {s.km.toFixed(1)} km · {s.name}
                </span>
              ))}
            </div>
          ) : null}
        </section>

        <div>
          <section id="look" aria-labelledby="look-title" className="relative z-20 -mt-8 scroll-mt-4 rounded-t-[32px] bg-white px-5 pb-14 pt-8 sm:px-8 lg:mt-0 lg:rounded-none lg:px-14 lg:pt-16">
            <div className="mx-auto max-w-[34rem]">
              <h2 id="look-title" className={h2}>Who is near you?</h2>
              <div className="mt-5">
                <Finder
                  areas={AREAS.map((a) => ({ ...a }))}
                  groups={GROUPS.map(({ id, label }) => ({ id, label }))}
                  first={first}
                  storeUrl={links.store}
                  query={links.query}
                  webUrl={links.web}
                />
              </div>
            </div>
          </section>

          <section aria-labelledby="chat-title" className="px-3 sm:px-8 lg:px-10">
            <div className="mx-auto max-w-[38rem] rounded-[32px] bg-[#CDF2B0] px-5 py-8 text-[#100A30] sm:px-8">
              <h2 id="chat-title" className={h2}>{chat.community ? "Can’t find it? Tell us." : "Prefer WhatsApp?"}</h2>
              <p className="mt-3 max-w-[28rem] text-[17px] leading-[1.5]">
                {chat.community
                  ? "Join our WhatsApp community and say what you need in Ibadan. We’ll help you find someone near you."
                  : "Tell Ahiver what you need and where you are. It looks for businesses near you and replies in the chat."}
              </p>
              <TrackedLink
                event="join_whatsapp_tapped"
                place="section"
                href={chat.href}
                className="mt-6 flex min-h-14 items-center justify-center gap-2.5 rounded-full bg-[#100A30] px-5 text-[17px] font-bold text-white transition-transform duration-150 ease-out active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#100A30]"
              >
                <span className="text-[#25D366]"><WhatsappIcon size={24} /></span>
                {chatLabel}
              </TrackedLink>
            </div>
          </section>

          <section aria-labelledby="how-title" className="px-5 pb-4 pt-16 sm:px-8 lg:px-14">
            <div className="mx-auto max-w-[34rem]">
              <h2 id="how-title" className={h2}>How it works</h2>
              <ol className="mt-6 space-y-5">
                {STEPS.map((s, i) => (
                  <li key={s.t} className="flex gap-4">
                    <span aria-hidden="true" className="flex h-[58px] w-[48px] shrink-0 items-center justify-center rounded-b-[12px] rounded-t-[24px] bg-[#3B55FF] pt-1 font-[family-name:var(--font-bricolage)] text-[22px] font-extrabold text-white">
                      {i + 1}
                    </span>
                    <span>
                      <span className="block text-[19px] font-bold tracking-[-0.015em]">{s.t}</span>
                      <span className="mt-1 block text-[16px] leading-normal text-[#62636B]">{s.d}</span>
                    </span>
                  </li>
                ))}
              </ol>
              <div className="relative mt-9 h-[430px] overflow-hidden rounded-[32px] bg-[#EEF0FF]">
                <div className="absolute left-1/2 top-9 w-[250px] -translate-x-1/2 overflow-hidden rounded-[38px] border-[8px] border-[#0B0B0C] bg-white shadow-[0_30px_60px_-30px_rgba(16,10,48,0.6)]">
                  <Image src="/join/home.webp" alt="The Ahiver app showing businesses on rings around Bodija, by distance" width={660} height={1364} sizes="250px" className="h-auto w-full" />
                </div>
              </div>
            </div>
          </section>

          <section aria-labelledby="q-title" className="px-5 pb-16 pt-14 sm:px-8 lg:px-14">
            <div className="mx-auto max-w-[34rem]">
              <h2 id="q-title" className={h2}>Quick answers</h2>
              <dl className="mt-6 space-y-6">
                {QUESTIONS.map((x) => (
                  <div key={x.q}>
                    <dt className="text-[18px] font-bold tracking-[-0.015em]">{x.q}</dt>
                    <dd className="mt-1.5 text-[16px] leading-[1.5] text-[#62636B]">{x.a}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </section>
        </div>
      </div>

      <section id="sell" aria-labelledby="sell-title" className="scroll-mt-0 bg-[#100A30] px-5 py-16 text-white sm:px-8">
        <div className="mx-auto max-w-[34rem]">
          <p className="text-[16px] font-semibold text-[#CDF2B0]">For business owners</p>
          <h2 id="sell-title" className={`${h2} mt-2`}>Let people near you find your business</h2>
          <p className="mt-4 text-[17px] leading-[1.5] text-white/85">
            Many people close to you don’t know what you sell. Put your business on Ahiver for free and show them.
          </p>
          <ol className="mt-7 space-y-4">
            {OWNER_STEPS.map((s, i) => (
              <li key={s} className="flex items-center gap-4 text-[17px] font-semibold leading-snug">
                <span aria-hidden="true" className="flex h-[50px] w-[42px] shrink-0 items-center justify-center rounded-b-[11px] rounded-t-[21px] bg-[#3B55FF] pt-1 font-[family-name:var(--font-bricolage)] text-[20px] font-extrabold">{i + 1}</span>
                {s}
              </li>
            ))}
          </ol>
          <div className="mt-8 flex flex-col gap-3">
            <TrackedLink event="join_sell_tapped" place="owners" href={links.sell} className="flex min-h-14 items-center justify-center rounded-full bg-[#CDF2B0] px-5 text-center text-[17px] font-bold text-[#100A30] transition-transform duration-150 ease-out active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">
              Add your business free
            </TrackedLink>
            <TrackedLink event="join_owners_group_tapped" place="owners" href={ownersGroup()} className="flex min-h-14 items-center justify-center gap-2.5 rounded-full bg-white/10 px-5 text-center text-[17px] font-bold transition-transform duration-150 ease-out active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">
              <span className="text-[#25D366]"><WhatsappIcon size={24} /></span>
              Join the owners’ group
            </TrackedLink>
          </div>
          <p className="mt-4 text-center text-[15px] text-white/75">Questions? Other business owners and the Ahiver team are in the group.</p>
        </div>
      </section>

      <section id="join-end" aria-labelledby="end-title" className="relative overflow-hidden bg-[#3B55FF] px-5 pt-14 text-white">
        <div className="mx-auto max-w-[34rem] text-center">
          <h2 id="end-title" className={`${h2} text-[clamp(2.500rem,11vw,4rem)]`}>See who is around you</h2>
          <div className="mx-auto mt-7 max-w-[27rem]">
            <StoreButtons links={links} appleFirst={appleFirst} place="end" />
            <TrackedLink event="join_web_app_tapped" place="end" href={links.web} className="mt-3 flex min-h-12 items-center justify-center text-[16px] font-semibold underline decoration-white/50 underline-offset-4">
              Use it in your browser
            </TrackedLink>
          </div>
        </div>
        <div aria-hidden="true" className="mx-auto mt-8 flex max-w-[620px] justify-center gap-3">
          {["mapo", "eleyele", "bodija", "dugbe", "challenge"].map((d, i) => (
            // eslint-disable-next-line @next/next/no-img-element -- small static drawings
            <img key={d} src={`/join/${d}.svg`} alt="" width={112} height={144} loading="lazy" className={`-mb-10 h-auto w-[30%] max-w-[112px] shrink-0 ${i % 2 ? "" : "translate-y-4"} ${i === 0 || i === 4 ? "hidden sm:block" : ""}`} />
          ))}
        </div>
      </section>

      <footer className="bg-[#100A30] px-5 pb-28 pt-8 text-[15px] text-white/85 lg:pb-8">
        <nav aria-label="Ahiver" className="mx-auto flex max-w-[60rem] flex-wrap justify-center gap-x-6 gap-y-1">
          {[["More for business owners", "/business"], ["Privacy", "/legal/privacy-policy"], ["Terms", "/legal/terms"]].map(([label, href]) => (
            <Link key={href} href={href} className="inline-flex min-h-11 items-center underline-offset-4 hover:underline">{label}</Link>
          ))}
        </nav>
      </footer>

      <StickyBar getUrl={links.get} whatsappUrl={chat.href} whatsappLabel={chatLabel} />
    </main>
  )
}
