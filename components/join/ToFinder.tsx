"use client"

import type { Group } from "@/lib/join/near"

/** Sent when a hero photo is tapped, so the list below opens on that type. */
export const SHOW_TYPE = "join:show-type"

/** Takes the visitor down to the list of businesses, on one type if given.
 * A plain link, so it still works before the page's code has loaded. */
export function ToFinder({ type, ...rest }: { type?: Group } & React.AnchorHTMLAttributes<HTMLAnchorElement>) {
  return (
    <a
      {...rest}
      href="#look"
      onClick={(e) => {
        if (type) window.dispatchEvent(new CustomEvent<Group>(SHOW_TYPE, { detail: type }))
        const look = document.getElementById("look")
        if (!look) return
        e.preventDefault()
        const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches
        look.scrollIntoView({ behavior: calm ? "auto" : "smooth" })
      }}
    />
  )
}
