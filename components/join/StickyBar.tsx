"use client"

import { useEffect, useState } from "react"

import { WhatsappIcon } from "./Icons"
import { TrackedLink } from "./TrackedLink"

/** Follows buyers on phones once the first buttons are out of sight, and steps
 * aside in the part for business owners. */
export function StickyBar({ getUrl, whatsappUrl, whatsappLabel }: { getUrl: string; whatsappUrl: string; whatsappLabel: string }) {
  const [show, setShow] = useState(false)
  useEffect(() => {
    const targets = ["join-top", "sell", "join-end"].map((id) => document.getElementById(id)).filter((e): e is HTMLElement => !!e)
    const seen = new Set<Element>(targets)
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) {
        if (e.isIntersecting) seen.add(e.target)
        else seen.delete(e.target)
      }
      setShow(seen.size === 0)
    })
    targets.forEach((t) => io.observe(t))
    return () => io.disconnect()
  }, [])

  return (
    <div
      inert={!show}
      className={`fixed inset-x-0 bottom-0 z-40 flex gap-2.5 bg-white px-4 pb-[max(12px,env(safe-area-inset-bottom))] pt-3 shadow-[0_-12px_30px_-18px_rgba(11,11,12,0.4)] transition-transform duration-300 ease-out motion-reduce:transition-none lg:hidden ${show ? "translate-y-0" : "translate-y-full"}`}
    >
      <TrackedLink event="join_get_app_tapped" place="bar" href={getUrl} className="flex min-h-13 flex-1 items-center justify-center rounded-full bg-[#D7F64A] text-[17px] font-bold text-[#0B0B0C] active:scale-[0.98]">
        Get the app
      </TrackedLink>
      <TrackedLink event="join_whatsapp_tapped" place="bar" href={whatsappUrl} aria-label={whatsappLabel} className="flex min-h-13 w-16 items-center justify-center rounded-full bg-[#25D366] text-[#0B0B0C] active:scale-[0.98]">
        <WhatsappIcon size={26} />
      </TrackedLink>
    </div>
  )
}
