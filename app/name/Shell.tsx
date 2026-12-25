// The frame around both street-name pages.
import Link from "next/link"

import { StreetName } from "@/components/name/StreetName"
import AhiverLogo from "@/components/v4/AhiverLogo"
import { joinLinks, pickTags } from "@/lib/join/links"
import { decode, type Card } from "@/lib/name/engine"

export type Params = Record<string, string | string[] | undefined>

/** Three cards chosen by hand, so the page opens with good ones. */
const SAMPLES = ["a002037020r3009", "a00000010130001", "a200016503c2102"]

export function Shell({ friend, params }: { friend: Card | null; params: Params }) {
  const tags = pickTags(params)
  // People who come from a card and not from an ad still get counted as such.
  if (!tags.has("utm_source")) {
    tags.set("utm_source", "street_name")
    if (friend) tags.set("utm_medium", "status")
  }
  const links = joinLinks(tags)
  return (
    <main className="min-h-[100svh] overflow-x-clip bg-white text-[#0B0B0C]">
      <header className="mx-auto flex max-w-[32rem] items-center px-5 pb-2 pt-4">
        <Link href="/" aria-label="Ahiver home" className="inline-flex min-h-11 items-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#3B55FF]">
          <AhiverLogo height={25} />
        </Link>
      </header>
      <StreetName friend={friend} samples={SAMPLES.map(decode).filter((c): c is Card => !!c)} storeUrl={links.store} webUrl={links.web} getUrl={links.get} query={links.query} />
      <footer className="px-5 pb-8 pt-3 text-[15px] text-[#62636B]">
        <nav aria-label="Ahiver" className="mx-auto flex max-w-[32rem] flex-wrap justify-center gap-x-6">
          {[["Own a business?", `/join${links.query ? `?${links.query}` : ""}#sell`], ["Privacy", "/legal/privacy-policy"], ["Terms", "/legal/terms"]].map(([label, href]) => (
            <Link key={label} href={href} className="inline-flex min-h-11 items-center underline-offset-4 hover:underline">{label}</Link>
          ))}
        </nav>
      </footer>
    </main>
  )
}
