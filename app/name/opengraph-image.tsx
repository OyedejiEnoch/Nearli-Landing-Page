import { decode, makeCard } from "@/lib/name/engine"
import { PREVIEW, previewImage } from "@/lib/name/preview"

export const alt = "What’s your street name? Get yours on Ahiver"
export const size = PREVIEW
export const contentType = "image/png"

export default function Image() {
  return previewImage(decode("a00000010130001") ?? makeCard(null), "Everybody has one", "What’s your street name?")
}
