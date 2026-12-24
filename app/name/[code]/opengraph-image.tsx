import { decode, makeCard, nameOf } from "@/lib/name/engine"
import { PREVIEW, previewImage } from "@/lib/name/preview"

export const alt = "A street name card from Ahiver"
export const size = PREVIEW
export const contentType = "image/png"

export default async function Image({ params }: { params: Promise<{ code: string }> }) {
  const card = decode((await params).code)
  return card ? previewImage(card, "My street name is", nameOf(card)) : previewImage(makeCard(null), "Everybody has one", "What’s your street name?")
}
