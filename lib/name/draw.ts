"use client"

// Draws a street-name card. The card on the page and the picture people post are
// the same drawing, so what they see is what their friends get.
import { characterSvg } from "./art"
import { lookOf, nameOf, placeLine, placeOf, THEMES, THINGS, type Card } from "./engine"
import { MARK } from "./mark"

export const CARD = { w: 360, h: 640 }

export type Fonts = { display: string; body: string }

/** The page's own fonts, by the names the browser knows them. */
export async function loadFonts(): Promise<Fonts> {
  const css = getComputedStyle(document.body)
  const family = (v: string) => css.getPropertyValue(v).trim() || "sans-serif"
  const fonts = { display: family("--font-bricolage"), body: family("--font-inter") }
  await Promise.all([document.fonts.load(`800 60px ${fonts.display}`), document.fonts.load(`700 18px ${fonts.body}`)]).catch(() => {})
  return fonts
}

const images = new Map<string, Promise<HTMLImageElement>>()
function characterImage(card: Card): Promise<HTMLImageElement> {
  const svg = characterSvg(lookOf(card), THEMES[card.theme].light)
  let image = images.get(svg)
  if (!image) {
    image = new Promise((resolve, reject) => {
      const i = new Image()
      i.onload = () => resolve(i)
      i.onerror = () => reject(new Error("character"))
      i.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
    })
    images.set(svg, image)
    if (images.size > 40) images.delete(images.keys().next().value!)
  }
  return image
}

/** Rounded corners by hand: phones from before 2022 have no roundRect. */
function round(x: CanvasRenderingContext2D, a: number, b: number, w: number, h: number, [tl, tr, br, bl]: [number, number, number, number]) {
  x.moveTo(a + tl, b)
  x.arcTo(a + w, b, a + w, b + h, tr)
  x.arcTo(a + w, b + h, a, b + h, br)
  x.arcTo(a, b + h, a, b, bl)
  x.arcTo(a, b, a + w, b, tl)
  x.closePath()
}

function backdrop(x: CanvasRenderingContext2D, kind: number, tone: string) {
  x.save()
  x.strokeStyle = tone
  x.fillStyle = tone
  if (kind === 0) {
    x.lineWidth = 30
    for (const q of [150, 222, 294, 366, 438]) {
      x.beginPath()
      x.arc(180, 390, q, 0, Math.PI * 2)
      x.stroke()
    }
  } else if (kind === 1) {
    for (let i = 0; i < 12; i++) {
      const a = (i * Math.PI) / 6
      x.beginPath()
      x.moveTo(180, 390)
      x.lineTo(180 + 700 * Math.cos(a), 390 + 700 * Math.sin(a))
      x.lineTo(180 + 700 * Math.cos(a + Math.PI / 12), 390 + 700 * Math.sin(a + Math.PI / 12))
      x.fill()
    }
  } else if (kind === 2) {
    for (let j = 0; j < 12; j++)
      for (let i = 0; i < 7; i++) {
        x.beginPath()
        x.arc(i * 64 + (j % 2 ? 32 : 0) - 12, j * 58, 13, 0, Math.PI * 2)
        x.fill()
      }
  } else if (kind === 3) {
    x.lineWidth = 14
    x.lineJoin = "round"
    for (let j = 0; j < 10; j++) {
      x.beginPath()
      for (let i = -1; i < 13; i++) x.lineTo(i * 32, j * 68 + (i % 2 ? 28 : 0))
      x.stroke()
    }
  } else {
    for (let j = 0; j < 6; j++)
      for (let i = 0; i < 5; i++) {
        const [a, b] = [i * 88 - (j % 2 ? 60 : 16), j * 116 - 12]
        x.beginPath()
        round(x, a, b, 62, 84, [31, 31, 9, 9])
        x.fill()
      }
  }
  x.restore()
}

/** Splits a name into at most three lines at the biggest size that fits. */
function fit(x: CanvasRenderingContext2D, name: string, family: string) {
  // "of", "to" and "on" stay with the word after them.
  const words = name.replace(/\b(of|to|on) /g, "$1\u00a0").split(" ")
  for (let size = 74; size > 34; size -= 2) {
    x.font = `800 ${size}px ${family}`
    if ("letterSpacing" in x) x.letterSpacing = `${(-0.035 * size).toFixed(2)}px`
    const lines: string[] = []
    for (const w of words) {
      const last = lines.at(-1)
      if (last !== undefined && x.measureText(`${last} ${w}`).width <= 312) lines[lines.length - 1] = `${last} ${w}`
      else lines.push(w)
    }
    const wide = Math.max(...lines.map((t) => x.measureText(t).width))
    if (wide <= 322 && lines.length <= 3 && lines.length * size * 0.94 <= 200) return { lines, size }
  }
  return { lines: [name], size: 34 }
}

/** `size` shrinks what is on the card, not the card: its colour still fills the picture. */
export async function drawCard(canvas: HTMLCanvasElement, card: Card, fonts: Fonts, width: number, size = 1) {
  const image = await characterImage(card)
  const theme = THEMES[card.theme]
  const s = width / CARD.w
  canvas.width = Math.round(width)
  canvas.height = Math.round(CARD.h * s)
  const x = canvas.getContext("2d")!
  x.setTransform(s, 0, 0, s, 0, 0)
  x.fillStyle = theme.bg
  x.fillRect(0, 0, CARD.w, CARD.h)
  backdrop(x, card.backdrop, theme.tone)
  x.translate(180, 320)
  x.scale(size, size)
  x.translate(-180, -320)

  const ink = theme.light ? "#FFFFFF" : "#0B0B0C"
  x.textAlign = "center"
  x.textBaseline = "alphabetic"
  x.fillStyle = ink
  x.font = `600 18px ${fonts.body}`
  // Nothing above 56 or below 592: WhatsApp covers those parts of a status.
  x.fillText("My street name is", 180, 74)

  const { lines, size: type } = fit(x, nameOf(card), fonts.display)
  const step = type * 0.94
  lines.forEach((t, i) => x.fillText(t, 180 - type * 0.0175, 90 + type * 0.76 + i * step))
  if ("letterSpacing" in x) x.letterSpacing = "0px"

  const top = 84 + lines.length * step
  // Bare heads leave air above them in the drawing, so those can be bigger.
  const high = THINGS[card.thing].id === "torch"
  const tall = Math.min(Math.min(506 - top, 320) * (high || card.look.hat === 12 ? 1 : card.look.hat ? 1.1 : 1.24), 372)
  const wide = (tall * 500) / 460
  x.drawImage(image, 180 - wide / 2, 506 - tall * 0.961, wide, tall)

  const where = placeLine(placeOf(card))
  x.fillStyle = ink
  x.font = `700 18.5px ${fonts.body}`
  const ask = where ? `${where}. What’s yours?` : "What’s yours?"
  if (x.measureText(ask).width > 330) x.font = `700 16px ${fonts.body}`
  x.fillText(ask, 180, 531)

  x.font = `700 18px ${fonts.body}`
  const link = "ahiver.com/name"
  const label = x.measureText(link).width
  const pill = label + 71
  const left = 180 - pill / 2
  x.fillStyle = theme.pill
  x.beginPath()
  round(x, left, 545, pill, 44, [22, 22, 22, 22])
  x.fill()
  x.save()
  x.translate(left + 15, 554)
  x.scale(28 / 471, 28 / 471)
  if (theme.pill === "#FFFFFF") {
    const paint = x.createLinearGradient(0, 0, 471, 431)
    paint.addColorStop(0, "#B125FB")
    paint.addColorStop(0.5, "#663EFA")
    paint.addColorStop(1, "#2A55FB")
    x.fillStyle = paint
  } else x.fillStyle = theme.pillText
  x.fill(new Path2D(MARK), "evenodd")
  x.restore()
  x.fillStyle = theme.pillText
  x.textAlign = "left"
  x.fillText(link, left + 51, 573.5)
}

/** The picture for a status: 1080 x 1920. A status fills the whole phone, so the
 * name and character are drawn smaller than on the page, with room around them. */
const ON_STATUS = 0.8

export async function cardFile(card: Card, fonts: Fonts): Promise<File> {
  const canvas = document.createElement("canvas")
  await drawCard(canvas, card, fonts, 1080, ON_STATUS)
  const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/png"))
  if (!blob) throw new Error("picture")
  return new File([blob], "my-street-name.png", { type: "image/png" })
}
