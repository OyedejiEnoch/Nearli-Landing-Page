// The small picture chat apps show beside a street-name link.
import { ImageResponse } from "next/og"

import { characterSvg } from "./art"
import { lookOf, THEMES, type Card } from "./engine"
import { BRICOLAGE_800 } from "./font"
import { MARK } from "./mark"

export const PREVIEW = { width: 1200, height: 630 }

export function previewImage(card: Card, small: string, title: string) {
  const font = Buffer.from(BRICOLAGE_800, "base64")
  const theme = THEMES[card.theme]
  const src = (svg: string) => `data:image/svg+xml;base64,${Buffer.from(svg).toString("base64")}`
  const mark = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 471 431" width="471" height="431"><path fill="${theme.pillText}" fill-rule="evenodd" d="${MARK}"/></svg>`
  const size = title.length > 24 ? 84 : 104
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", alignItems: "center", background: theme.bg, color: theme.light ? "#FFFFFF" : "#0B0B0C", fontFamily: "Bricolage" }}>
        <div style={{ display: "flex", flexDirection: "column", width: 640, paddingLeft: 64 }}>
          <div style={{ fontSize: 34 }}>{small}</div>
          <div style={{ fontSize: size, lineHeight: 0.96, letterSpacing: size * -0.035, marginTop: 14 }}>{title}</div>
          <div style={{ display: "flex", marginTop: 34 }}>
            <div style={{ display: "flex", alignItems: "center", background: theme.pill, color: theme.pillText, borderRadius: 60, padding: "14px 34px 16px 24px", fontSize: 34 }}>
              {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text -- drawn into a picture */}
              <img src={src(mark)} width={46} height={42} style={{ marginRight: 16 }} />
              ahiver.com/name
            </div>
          </div>
        </div>
        {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text -- drawn into a picture */}
        <img src={src(characterSvg(lookOf(card), theme.light, 640))} width={620} height={570} style={{ marginLeft: -50 }} />
      </div>
    ),
    { ...PREVIEW, fonts: [{ name: "Bricolage", data: font, weight: 800, style: "normal" }] },
  )
}
