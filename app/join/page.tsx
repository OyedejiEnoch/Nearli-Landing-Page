// ahiver.com/join: where ads, flyers and shared links send people, so the top must
// make sense to a stranger from any of them. It answers "what is this?" first,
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
import { ToFinder } from "@/components/join/ToFinder"
import { TrackedLink, TrackView } from "@/components/join/TrackedLink"
import AhiverLogo from "@/components/v4/AhiverLogo"
import { isAppleMobile } from "@/lib/getLink"
import { joinLinks, ownersGroup, pickTags, whatsapp } from "@/lib/join/links"
import { AREAS, getNear, GROUPS, type Group } from "@/lib/join/near"
import { SHARE_DESCRIPTION, SHARE_IMAGE, SHARE_TITLE } from "@/lib/share"

export const metadata: Metadata = {
  title: "Find businesses near you",
  description: "Tailors, food, hair, services: see who is near you, how far they are and what they sell. Free to use.",
  alternates: { canonical: "/join" },
  openGraph: { title: SHARE_TITLE, description: SHARE_DESCRIPTION, url: "/join", type: "website", images: [SHARE_IMAGE] },
  // An ad page: search visitors belong on the homepage.
  robots: { index: false, follow: true },
}

const h2 = "font-[family-name:var(--font-bricolage)] text-[clamp(1.9rem,8.7vw,2.875rem)] font-extrabold leading-[1.02] tracking-[-0.035em] text-balance"
const pill = "flex min-h-14 items-center justify-center gap-2.5 rounded-full px-5 text-center text-[17px] font-bold transition-transform duration-150 ease-out active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-4"

function StoreButtons({ links, appleFirst, place }: { links: { ios: string; android: string }; appleFirst: boolean; place: string }) {
  const look =
    "flex min-h-[56px] flex-1 items-center justify-center gap-2.5 whitespace-nowrap rounded-[18px] bg-white px-2 text-left max-[359px]:gap-1.5 max-[359px]:px-1 text-[#0B0B0C] transition-transform duration-150 ease-out active:scale-[0.97] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
  const apple = (
    <TrackedLink key="ios" event="join_app_store_tapped" place={place} href={links.ios} className={look}>
      <AppleIcon size={25} />
      <span className="leading-none">
        <span className="block text-[12px] font-medium max-[359px]:text-[11px]">Download on the</span>
        <span className="mt-1 block text-[16.5px] font-bold max-[359px]:text-[15px] tracking-[-0.02em]">App Store</span>
      </span>
    </TrackedLink>
  )
  const play = (
    <TrackedLink key="play" event="join_play_store_tapped" place={place} href={links.android} className={look}>
      <PlayIcon size={23} />
      <span className="leading-none">
        <span className="block text-[12px] font-medium max-[359px]:text-[11px]">Get it on</span>
        <span className="mt-1 block text-[16.5px] font-bold max-[359px]:text-[15px] tracking-[-0.02em]">Google Play</span>
      </span>
    </TrackedLink>
  )
  return <div className="flex gap-2.5">{appleFirst ? [apple, play] : [play, apple]}</div>
}

/** Distance rings: quiet, the same blue as the page, one step lighter. */
function Rings({ className }: { className: string }) {
  return (
    <svg aria-hidden="true" viewBox="0 0 1300 1300" fill="none" stroke="#4D65FF" strokeWidth="26" className={`pointer-events-none absolute left-1/2 h-[1300px] w-[1300px] max-w-none -translate-x-1/2 ${className}`}>
      {[110, 215, 320, 425, 530, 635].map((r) => (
        <circle key={r} cx="650" cy="650" r={r} />
      ))}
    </svg>
  )
}

// Stock photos of the kinds of business on Ahiver, never one owner's own pictures.
const DOORS: { type: Group; label: string; photo: string; size: string }[] = [
  { type: "fashion", label: "Tailors", photo: "tailor", size: "h-[84%]" },
  { type: "food", label: "Food", photo: "food", size: "h-full" },
  { type: "beauty", label: "Beauty", photo: "beauty", size: "h-[84%]" },
]

const STEPS = [
  { t: "Say where you are", d: "Or pick your area." },
  { t: "See who is close", d: "With photos and the distance." },
  { t: "Message them", d: "Ask the price, then go and get it." },
]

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

  return (
    <main className="bg-white text-[#0B0B0C]">
      <TrackView />

      <div className="lg:grid lg:grid-cols-2">
        <section className="relative overflow-hidden bg-[#3B55FF] px-5 pt-5 text-white sm:px-8 lg:sticky lg:top-0 lg:h-[100svh] lg:px-14 lg:pt-8">
          <Rings className="bottom-[-420px]" />
          <div className="relative mx-auto flex h-full max-w-[35rem] flex-col">
            <div id="join-top">
              <div className="flex items-center justify-between gap-3">
                <Link href="/" aria-label="Ahiver home" className="inline-flex min-h-11 items-center rounded-lg focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">
                  <AhiverLogo height={29} plain />
                </Link>
                <a href="#sell" className="inline-flex min-h-11 items-center text-[15px] font-semibold underline decoration-white/50 underline-offset-4">
                  Own a business?
                </a>
              </div>
              <h1 className="mt-4 font-[family-name:var(--font-bricolage)] text-[clamp(2.6rem,12.8vw,3.5rem)] font-extrabold leading-[0.96] tracking-[-0.045em] text-balance lg:mt-[clamp(0.75rem,3.5vh,2.25rem)] lg:text-[clamp(3rem,min(5.4vw,8.6vh),5rem)]">
                Find the businesses around you
              </h1>
              <p className="mt-3.5 text-balance text-[17px] font-medium leading-[1.42] lg:mt-5 lg:max-w-[30rem] lg:text-[19px]">
                Tailors, food, hair, furniture and more. See how far they are and message them before you leave home. It’s free.
              </p>
              <ToFinder className={`${pill} mt-[18px] bg-[#D7F64A] text-[#0B0B0C] focus-visible:outline-white lg:hidden`}>
                See who is near you
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M12 4v16M5 13l7 7 7-7" />
                </svg>
              </ToFinder>
              <div className="mt-3 max-w-[29rem] lg:mt-6">
                <StoreButtons links={links} appleFirst={appleFirst} place="hero" />
              </div>
            </div>

            {/* On a laptop the doors take whatever height is left. */}
            <div className="mt-6 flex h-[51vw] max-h-[250px] items-end justify-between gap-2.5 lg:mt-auto lg:h-auto lg:max-h-[380px] lg:min-h-0 lg:flex-1 lg:gap-5 lg:pt-7">
              {DOORS.map((d) => (
                <ToFinder
                  key={d.type}
                  type={d.type}
                  className={`relative block w-full overflow-hidden rounded-t-[999px] border-4 border-b-0 border-white bg-[#E3E8FF] focus-visible:outline-3 focus-visible:outline-[#D7F64A] ${d.size}`}
                >
                  {/* eslint-disable-next-line @next/next/no-img-element -- already sized and compressed */}
                  <img src={`/join/${d.photo}.webp`} alt="" width={400} height={714} className="h-full w-full object-cover object-top" />
                  <span className="absolute bottom-2.5 left-1/2 -translate-x-1/2 rounded-full bg-white px-3 py-1.5 text-[13.5px] font-bold text-[#0B0B0C] lg:bottom-4 lg:px-4 lg:text-[15px]">{d.label}</span>
                </ToFinder>
              ))}
            </div>
          </div>
        </section>

        <div>
          <section id="look" aria-labelledby="look-title" className="px-5 pt-8 sm:px-8 lg:px-14 lg:pt-12">
            <div className="mx-auto max-w-[35rem]">
              <h2 id="look-title" className={h2}>Who is near you?</h2>
              <div className="mt-3">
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

          <div className="mx-auto max-w-[39rem] px-3 sm:px-8 lg:max-w-[43rem] lg:px-10">
            <section aria-labelledby="how-title" className="relative mt-12 overflow-hidden rounded-[28px] bg-[#E3E8FF] px-5 pb-2 pt-7 sm:px-8">
              <h2 id="how-title" className={h2}>How it works</h2>
              <ol className="relative z-10 mt-5 w-[46%] space-y-5 pb-5 sm:w-[48%]">
                {STEPS.map((s, i) => (
                  <li key={s.t}>
                    <span aria-hidden="true" className="flex h-10 w-[34px] items-center justify-center rounded-b-[8px] rounded-t-[17px] bg-[#3B55FF] pt-0.5 font-[family-name:var(--font-bricolage)] text-[17px] font-extrabold text-white">
                      {i + 1}
                    </span>
                    <span className="mt-2 block text-[17px] font-bold leading-tight tracking-[-0.015em]">{s.t}</span>
                    <span className="mt-1 block text-[14.5px] leading-[1.35] text-[#4A4B57]">{s.d}</span>
                  </li>
                ))}
              </ol>
              <Image
                src="/join/app-home.webp"
                alt="The Ahiver app: businesses as doors around you, each with its distance"
                width={660}
                height={1400}
                sizes="260px"
                className="absolute left-[53%] top-[9.9rem] h-auto w-[225px] max-w-none rounded-[32px] sm:w-[250px]"
              />
            </section>

            <section aria-labelledby="chat-title" className="relative mt-3 overflow-hidden rounded-[28px] bg-[#3B55FF] px-5 pb-6 pt-7 text-white sm:px-8">
              {/* eslint-disable-next-line @next/next/no-img-element -- small static drawing */}
              <img src="/join/cake.svg" alt="" width={112} height={103} loading="lazy" className="absolute right-2 top-2 sm:right-6" />
              <p className="relative inline-block rounded-[18px] bg-white px-4 py-2.5 text-[16px] font-semibold text-[#0B0B0C]">
                I need a cake in Akobo
                <svg viewBox="0 0 64 54" aria-hidden="true" className="absolute bottom-0 left-[-7px] h-[17px] w-5">
                  <path d="M24 0C24 28 14 44 0 52C28 56 54 44 64 26V0Z" fill="#fff" />
                </svg>
              </p>
              <h2 id="chat-title" className={`${h2} mt-6 max-w-[17rem] sm:max-w-[25rem]`}>{chat.community ? "Can’t find it? Tell us." : "Rather ask on WhatsApp?"}</h2>
              <p className="mt-2.5 max-w-[28rem] text-[16px] leading-[1.45]">
                {chat.community
                  ? "Join our WhatsApp community and say what you need in Ibadan. We’ll help you find someone near you."
                  : "Tell Ahiver what you need and where you are. It looks for businesses near you and replies in the chat."}
              </p>
              <TrackedLink event="join_whatsapp_tapped" place="section" href={chat.href} className={`${pill} mt-5 bg-white text-[#0B0B0C] focus-visible:outline-white`}>
                <span className="text-[#25D366]"><WhatsappIcon size={24} /></span>
                {chatLabel}
              </TrackedLink>
            </section>
          </div>

          <section aria-labelledby="q-title" className="px-5 pb-14 pt-12 sm:px-8 lg:px-14">
            <div className="mx-auto max-w-[35rem]">
              <h2 id="q-title" className={h2}>Quick answers</h2>
              <div className="mt-3">
                {QUESTIONS.map((x) => (
                  <details key={x.q} className="group border-b border-[#E6E8F0]">
                    <summary className="flex min-h-[60px] cursor-pointer list-none items-center justify-between gap-4 rounded-md text-[17px] font-semibold tracking-[-0.01em] focus-visible:outline-2 focus-visible:outline-[#3B55FF] [&::-webkit-details-marker]:hidden">
                      {x.q}
                      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#3B55FF" strokeWidth="2.6" strokeLinecap="round" aria-hidden="true" className="shrink-0 transition-transform duration-200 ease-out group-open:rotate-45 motion-reduce:transition-none">
                        <path d="M12 5v14M5 12h14" />
                      </svg>
                    </summary>
                    <p className="pb-5 pr-9 text-[16px] leading-[1.5] text-[#55565E]">{x.a}</p>
                  </details>
                ))}
              </div>
            </div>
          </section>
        </div>
      </div>

      <section id="sell" aria-labelledby="sell-title" className="relative bg-[#0B0B0C] px-5 pb-12 pt-11 text-white sm:px-8 lg:py-16">
        <div className="mx-auto max-w-[35rem]">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-[16px] font-semibold text-[#D7F64A]">For business owners</p>
              <h2 id="sell-title" className={`${h2} mt-2`}>Let people near you find your business</h2>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element -- small static drawing */}
            <img src="/join/sango.svg" alt="" width={200} height={260} loading="lazy" className="h-auto w-[24%] max-w-[120px] shrink-0 rounded-b-[14px] rounded-t-[60px]" />
          </div>
          <p className="mt-4 text-[16.5px] leading-[1.5] text-white/85">
            Sign up with your email, add photos and prices, and people near you can find you and message you. It’s free.
          </p>
          <div className="mt-6 flex flex-col gap-2.5">
            <TrackedLink event="join_sell_tapped" place="owners" href={links.sell} className={`${pill} bg-[#D7F64A] text-[#0B0B0C] focus-visible:outline-white`}>
              Add your business free
            </TrackedLink>
            <TrackedLink event="join_owners_group_tapped" place="owners" href={ownersGroup()} className={`${pill} bg-[#26262A] focus-visible:outline-white`}>
              <span className="text-[#25D366]"><WhatsappIcon size={24} /></span>
              Join the owners’ group
            </TrackedLink>
          </div>
        </div>
      </section>

      <section id="join-end" aria-labelledby="end-title" className="relative overflow-hidden bg-[#3B55FF] px-5 pb-10 pt-12 text-white">
        <Rings className="top-[-560px]" />
        <div className="relative mx-auto max-w-[27rem] text-center">
          <h2 id="end-title" className={`${h2} text-[clamp(2.3rem,10.3vw,3.5rem)]`}>See who is around you</h2>
          <div className="mt-6">
            <StoreButtons links={links} appleFirst={appleFirst} place="end" />
          </div>
          <TrackedLink event="join_web_app_tapped" place="end" href={links.web} className="mt-3 inline-flex min-h-12 items-center justify-center text-[16px] font-semibold underline decoration-white/50 underline-offset-4">
            Use it in your browser
          </TrackedLink>
        </div>
      </section>

      <footer className="bg-[#0B0B0C] px-5 pb-28 pt-5 text-[15px] text-white/85 lg:pb-6">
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
