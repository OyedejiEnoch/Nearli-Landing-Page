// Where the link on somebody's card leads: their name first, then yours.
import type { Metadata } from "next"
import { redirect } from "next/navigation"

import { decode, nameOf } from "@/lib/name/engine"
import { Shell, type Params } from "../Shell"

type Props = { params: Promise<{ code: string }>; searchParams: Promise<Params> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const card = decode((await params).code)
  if (!card) return { title: { absolute: "What’s your street name? · Ahiver" } }
  const title = `My street name is ${nameOf(card)}. What’s yours?`
  const description = "Tell us your area and get your own street name. Free, no download."
  return {
    title: { absolute: title },
    description,
    alternates: { canonical: "/name" },
    robots: { index: false, follow: true },
    openGraph: { title, description },
    twitter: { card: "summary_large_image", title, description },
  }
}

export default async function FriendPage({ params, searchParams }: Props) {
  const card = decode((await params).code)
  if (!card) redirect("/name")
  return <Shell friend={card} params={await searchParams} />
}
