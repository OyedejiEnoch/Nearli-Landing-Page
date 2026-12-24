// ahiver.com/name: everybody gets a funny street name with its own character,
// posts it on their status, and their friends come back for theirs.
import type { Metadata } from "next"

import { Shell, type Params } from "./Shell"

export const metadata: Metadata = {
  title: { absolute: "What’s your street name? · Ahiver" },
  description: "Tell us your area and get your funny street name. Free, no download.",
  alternates: { canonical: "/name" },
  openGraph: { title: "What’s your street name?", description: "Tell us your area and get yours. Free, no download.", url: "/name" },
}

export default async function NamePage({ searchParams }: { searchParams: Promise<Params> }) {
  return <Shell friend={null} params={await searchParams} />
}
