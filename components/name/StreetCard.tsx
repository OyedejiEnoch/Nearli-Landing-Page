"use client"

import { useEffect, useRef } from "react"

import { CARD, drawCard, loadFonts } from "@/lib/name/draw"
import { nameOf, type Card } from "@/lib/name/engine"

/** One card, drawn at the size it is shown. */
export function StreetCard({ card, className = "", hidden = false }: { card: Card; className?: string; hidden?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    let live = true
    // Draw aside first, so a card is never seen half finished.
    void (async () => {
      const fonts = await loadFonts()
      const el = ref.current
      if (!live || !el) return
      const width = Math.min(1080, Math.max(120, el.clientWidth) * Math.min(3, window.devicePixelRatio || 1))
      const aside = document.createElement("canvas")
      await drawCard(aside, card, fonts, width)
      if (!live) return
      el.width = aside.width
      el.height = aside.height
      el.getContext("2d")?.drawImage(aside, 0, 0)
    })().catch(() => {})
    return () => {
      live = false
    }
  }, [card])
  return (
    <canvas
      ref={ref}
      width={CARD.w}
      height={CARD.h}
      className={`block h-auto w-full ${className}`}
      style={{ aspectRatio: `${CARD.w} / ${CARD.h}` }}
      {...(hidden ? { "aria-hidden": true } : { role: "img", "aria-label": `Card: my street name is ${nameOf(card)}` })}
    />
  )
}
