"use client"

import { useEffect } from "react"

import { track, type JoinEvent } from "@/lib/join/track"

export function TrackedLink({
  event,
  place,
  ...rest
}: { event: JoinEvent; place: string } & React.AnchorHTMLAttributes<HTMLAnchorElement>) {
  return <a {...rest} onClick={() => track(event, { place })} />
}

export function TrackView() {
  useEffect(() => track("join_viewed"), [])
  return null
}
