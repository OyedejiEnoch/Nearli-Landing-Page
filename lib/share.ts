/**
 * What people see when an Ahiver link is pasted in WhatsApp, X or Facebook.
 *
 * It is a plain file on purpose: the picture used to be drawn by code, failed
 * without an error, and every link went out with no picture. A page that sets
 * its own `openGraph` replaces the layout's, so it must list this picture too.
 */
export const SHARE_IMAGE = {
  url: "/share/ahiver-knows.png",
  width: 1200,
  height: 630,
  type: "image/png",
  alt: "“Please, who knows a good tailor around here?” Ahiver knows.",
}

export const SHARE_TITLE = "Find businesses near you · Ahiver"
export const SHARE_DESCRIPTION = "See who is close, how far they are and what they sell. Then message them yourself. Free to use."
