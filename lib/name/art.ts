// The characters on ahiver.com/name, drawn in code: a body, a face, a hat and
// something to hold are picked apart from each other, so the same body rarely
// looks the same twice. Plain SVG strings, so the page, the shared picture and
// the link preview all draw from here.

const N = "#100A30"
const W = "#FFFFFF"
const BLUE = "#3B55FF"
const LIME = "#D7F64A"
const ZOBO = "#6E0F2F"
const PALE = "#DDE3FF"
const YE = "#FFC62E"
const GO = "#E0932F"
const GL = "#F6BC5F"
const RED = "#E23A2E"
const GR = "#4E9B2F"
const BR = "#7A4526"

const r = (x: number, y: number, w: number, h: number, f: string, rx = 0, ex = "") =>
  `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${f}" ${ex}/>`
const c = (x: number, y: number, q: number, f: string, ex = "") => `<circle cx="${x}" cy="${y}" r="${q}" fill="${f}" ${ex}/>`
const e = (x: number, y: number, a: number, b: number, f: string) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="${f}"/>`
const p = (d: string, f: string, ex = "") => `<path d="${d}" fill="${f}" ${ex}/>`
const l = (d: string, s: string, w: number, ex = "") =>
  `<path d="${d}" fill="none" stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${ex}/>`
const g = (t: string, inner: string) => `<g transform="${t}">${inner}</g>`

type Body = {
  art: string
  /** Middle of the eyes, and size. */
  face: [number, number, number]
  /** Where a hat sits, and size. */
  top: [number, number, number]
  arms: [[number, number], [number, number]]
  /** Two legs and where they start; none for things on wheels or poles. */
  legs: [number, number, number] | null
  /** Dark things need a light mouth. */
  dark?: boolean
  /** Where it touches the ground, when it has no legs. */
  ground?: number
  noHat?: boolean
  /** Keeps a raised hand from covering the face. */
  low?: boolean
}

const grid = (n: number, f: (i: number) => string) => Array.from({ length: n }, (_, i) => f(i)).join("")

export const BODIES = {
  puff: {
    art: c(200, 205, 110, GO) + l("M118 176a92 92 0 0 1 56-54", GL, 15) + c(262, 262, 5, "#B9701F") + c(244, 278, 4, "#B9701F") + c(276, 240, 4, "#B9701F") + c(140, 268, 4, "#B9701F") + c(156, 284, 5, "#B9701F"),
    face: [200, 200, 1.05], top: [200, 104, 1], arms: [[96, 216], [304, 216]], legs: [168, 232, 306],
  },
  suya: {
    art: l("M200 44V336", "#E9C48B", 11) + r(128, 70, 144, 74, "#8A3F16", 24) + r(116, 148, 168, 110, "#9A4A1B", 30) + r(130, 262, 140, 64, "#8A3F16", 24) + l("M150 92h84M146 284h74M136 174h20M246 238h18", GO, 8) + c(252, 120, 5, RED) + c(156, 124, 4, GL) + c(248, 306, 5, RED),
    face: [200, 190, 0.98], top: [200, 74, 0.86], arms: [[118, 212], [282, 212]], legs: [174, 226, 318], dark: true,
  },
  amala: {
    art: e(200, 306, 152, 28, W) + e(200, 300, 128, 19, "#5C9A1F") + p("M200 300c44 0 92-2 116-10-6 14-40 26-100 28z", YE) + p("M96 302C84 150 132 94 200 94s116 56 104 208c-34 14-174 14-208 0z", "#3B2430") + l("M128 184c6-30 22-48 44-56", "#6B4A58", 13),
    face: [200, 204, 1.05], top: [200, 96, 1], arms: [[96, 230], [304, 230]], legs: [168, 232, 326], dark: true,
  },
  danfo: {
    art: r(82, 104, 236, 210, YE, 36) + r(104, 126, 192, 88, W, 20) + r(82, 244, 236, 17, N) + r(82, 269, 236, 7, N) + c(110, 296, 14, W, `stroke="${N}" stroke-width="5"`) + c(290, 296, 14, W, `stroke="${N}" stroke-width="5"`) + r(158, 286, 84, 20, W, 6) + l("M176 296h48", N, 5) + l("M70 150v34M330 150v34", N, 10),
    face: [200, 168, 0.95], top: [200, 108, 1], arms: [[84, 226], [316, 226]], legs: [146, 254, 312],
  },
  jollof: {
    art: p("M98 214C98 142 142 108 200 108s102 34 102 106z", "#EA6A2B") + grid(16, (i) => l(`M${122 + ((i * 53) % 156)} ${142 + ((i * 29) % 62)}l9-5`, "#F9A35C", 6)) + c(166, 146, 6, GR) + c(238, 164, 6, GR) + c(204, 128, 5, GR) + g("translate(262 118) rotate(32)", r(-6, -42, 12, 40, W, 6) + c(-6, -44, 8, W) + c(6, -44, 8, W) + e(0, 10, 24, 30, "#9A4A1B")) + r(76, 206, 248, 22, W, 11) + p("M88 222h224c0 64-44 102-112 102S88 286 88 222z", W) + p("M96 262c10 38 48 62 104 62s94-24 104-62c-30 12-178 12-208 0z", BLUE),
    face: [200, 250, 0.82], top: [190, 114, 0.9], arms: [[92, 250], [308, 250]], legs: [170, 230, 320],
  },
  boli: {
    art: g("rotate(7 200 205)", r(132, 80, 136, 250, "#EBA83A", 68) + p("M166 88q34-22 68 0-8-30-34-30t-34 30z", BR) + l("M150 134q10 10 24 8M232 120q8 12 22 10M146 276q12 10 28 6M226 290q12 6 24-2M242 236q10 4 16-2M148 224q6 6 12 4", BR, 9)),
    face: [200, 184, 0.98], top: [208, 76, 0.86], arms: [[132, 222], [268, 222]], legs: [172, 228, 322],
  },
  akara: {
    art: grid(12, (i) => c(200 + 88 * Math.cos((i * Math.PI) / 6), 206 + 80 * Math.sin((i * Math.PI) / 6), 31, "#B0601F")) + e(200, 206, 98, 90, "#B0601F") + l("M122 176q16-34 48-44", "#D98A3C", 13) + c(268, 238, 6, "#7E3F10") + c(254, 262, 4, "#7E3F10") + c(140, 258, 5, "#7E3F10") + c(164, 278, 4, "#7E3F10") + c(276, 176, 5, RED) + c(126, 218, 4, RED),
    face: [200, 200, 1.02], top: [200, 100, 1], arms: [[88, 220], [312, 220]], legs: [168, 232, 302],
  },
  moimoi: {
    art: p("M142 108q58-24 116 0l40 200q-98 30-196 0z", "#F0893A") + l("M152 132l-14 74", "#F9B27A", 12) + c(246, 146, 5, GR) + c(166, 268, 5, RED) + c(258, 272, 5, GR) + c(228, 126, 4, RED) + p("M84 322c-14-46 6-84 40-104 14 40 34 84 76 106-34 14-84 14-116-2z", GR) + p("M316 322c14-46-6-84-40-104-14 40-34 84-76 106 34 14 84 14 116-2z", "#3F8424") + l("M108 306c0-26 6-50 16-70M292 306c0-26-6-50-16-70", "#7FC152", 5),
    face: [200, 194, 0.98], top: [200, 102, 0.86], arms: [[118, 214], [282, 214]], legs: [170, 230, 326],
  },
  zobo: {
    art: l("M244 120L272 34h30", LIME, 13) + p("M112 96h176l-20 222q-68 18-136 0z", W) + p("M122 134h156l-16 176q-62 14-124 0z", "#8E1B43") + p("M122 134h156l-3 26q-76 14-150 0z", "#B23560") + r(214, 146, 34, 34, "#D9739A", 8, 'transform="rotate(14 231 163)"') + l("M140 176l8 96", "#C9527E", 9),
    face: [200, 214, 0.95], top: [184, 98, 0.94], arms: [[124, 220], [276, 220]], legs: [170, 230, 318], dark: true,
  },
  pepper: {
    art: l("M200 126c0-26 8-40 28-54", GR, 17) + p("M200 126c-74-24-124 16-120 82 4 68 62 114 120 120 58-6 116-52 120-120 4-66-46-106-120-82z", RED) + p("M152 124q48-26 96 0-18 22-48 12-30 10-48-12z", GR) + l("M112 188q4-30 34-40", "#FF8A73", 14),
    face: [200, 206, 1.04], top: [200, 122, 1], arms: [[88, 226], [312, 226]], legs: [172, 228, 316],
  },
  okada: {
    art: r(160, 236, 80, 152, N, 38) + l("M178 300h44M178 322h44M178 344h44M182 366h36", "#6A6592", 6) + p("M118 120h164l-24 176q-58 20-116 0z", RED) + p("M146 262h108l-6 40q-48 12-96 0z", "#A9241B") + l("M46 122q24-22 60-20h188q36-2 60 20", N, 15) + l("M34 134l18-14M366 134l-18-14", LIME, 21) + l("M96 100L74 58M304 100l22-42", N, 8) + e(66, 46, 27, 16, W) + e(334, 46, 27, 16, W) + c(200, 184, 70, W, `stroke="${N}" stroke-width="11"`) + r(162, 268, 76, 24, YE, 5) + l("M176 280h48", N, 5),
    face: [200, 172, 0.92], top: [200, 104, 0.9], arms: [[128, 236], [272, 236]], legs: null, ground: 388,
  },
  keke: {
    art: p("M92 318V188q0-96 108-96t108 96v130z", YE) + p("M116 206q0-84 84-84t84 84z", W) + r(92, 236, 216, 12, GR) + r(176, 262, 48, 72, N, 22) + c(122, 280, 15, W, `stroke="${N}" stroke-width="5"`) + c(278, 280, 15, W, `stroke="${N}" stroke-width="5"`) + r(96, 316, 40, 34, N, 10) + r(264, 316, 40, 34, N, 10),
    face: [200, 176, 0.92], top: [200, 98, 1], arms: [[92, 236], [308, 236]], legs: null, ground: 350,
  },
  gele: {
    art: p("M200 316c-78 0-108-52-100-112-46-34-24-112 44-104 14-52 104-66 124-10 72-14 92 72 38 114 6 64-30 112-106 112z", "#C2417C") + l("M116 190c50-40 110-52 186-42M142 104c10 26 34 44 62 52M268 94c-14 20-30 34-50 44M110 158c40-14 70-16 104-10M306 128c-30 2-56 10-78 24", "#E88BB4", 9) + l("M108 262q92 34 184 0", LIME, 12),
    face: [200, 212, 1], top: [200, 74, 0.8], arms: [[104, 236], [296, 236]], legs: [170, 230, 310], noHat: true,
  },
  gen: {
    art: r(116, 92, 168, 56, N, 18) + r(178, 76, 44, 22, "#8C8AA3", 8) + r(88, 134, 224, 176, "#E4572E", 26) + l("M262 262h30M262 278h30M262 294h30", "#A9340F", 8) + c(116, 286, 13, YE) + l("M88 168h-26M62 168v-22", "#8C8AA3", 11) + c(56, 118, 13, "rgba(255,255,255,.65)") + c(42, 92, 9, "rgba(255,255,255,.45)") + l("M112 162h40", "#FF9C7A", 9),
    face: [200, 212, 1.02], top: [200, 94, 0.95], arms: [[90, 236], [310, 236]], legs: [146, 254, 308],
  },
  water: {
    art: p("M106 88q94 18 188 0-18 118 0 232-94-20-188 0 18-114 0-232z", "#F3F7FF") + p("M114 268q43-16 86 0t84 0q2 26 10 52-94-20-188 0 6-26 8-52z", "#9CB6FF") + l("M118 110q82 14 164 0M116 300q84-14 168 0", BLUE, 7) + p("M200 118c12 16 17 22 17 30a17 17 0 0 1-34 0c0-8 5-14 17-30z", BLUE),
    face: [200, 204, 0.98], top: [200, 94, 0.95], arms: [[114, 214], [286, 214]], legs: [168, 232, 312],
  },
  bread: {
    art: p("M100 314V190c-30-24-20-88 38-88h124c58 0 68 64 38 88v124q-100 16-200 0z", "#B9692A") + p("M120 300V182c-22-20-14-62 24-62h112c38 0 46 42 24 62v118q-80 12-160 0z", "#F7DDB0") + c(150, 280, 4, "#DDB77E") + c(252, 272, 5, "#DDB77E") + c(238, 144, 4, "#DDB77E") + c(158, 150, 5, "#DDB77E"),
    face: [200, 206, 1.02], top: [200, 106, 1], arms: [[100, 230], [300, 230]], legs: [168, 232, 316],
  },
  chinchin: {
    art: r(104, 118, 192, 204, "#EEF1FF", 34) + grid(26, (i) => g(`translate(${124 + ((i * 47) % 152)} ${(i % 2 ? 142 : 286) + ((i * 17) % 24)}) rotate(${i * 37})`, r(-10, -10, 20, 20, i % 3 ? GO : GL, 5))) + r(116, 84, 168, 42, BLUE, 14) + l("M136 104h128", "#7E90FF", 7) + r(124, 172, 152, 104, W, 26),
    face: [200, 210, 0.92], top: [200, 88, 0.95], arms: [[104, 226], [296, 226]], legs: [168, 232, 318],
  },
  corn: {
    art: r(140, 66, 120, 250, YE, 60) + grid(28, (i) => r(153 + (i % 4) * 25, 92 + Math.floor(i / 4) * 31, 19, 22, i % 5 ? "#FFD75E" : "#F2A91C", 8)) + p("M200 332C120 330 84 262 112 168c24 26 40 96 88 164z", GR) + p("M200 332c80-2 116-70 88-164-24 26-40 96-88 164z", "#3F8424") + l("M126 214c8 40 28 74 54 98M274 214c-8 40-28 74-54 98", "#7FC152", 5),
    face: [200, 170, 0.98], top: [200, 72, 0.86], arms: [[118, 236], [282, 236]], legs: [172, 228, 326],
  },
  coconut: {
    art: c(200, 206, 110, "#6B3F22") + grid(14, (i) => l(`M${200 + 108 * Math.cos(i * 0.449)} ${206 + 108 * Math.sin(i * 0.449)}l${11 * Math.cos(i * 0.449 + 0.5)} ${11 * Math.sin(i * 0.449 + 0.5)}`, "#8D5A36", 7)) + l("M122 176q14-34 46-48", "#94603B", 14) + l("M262 250l10 14M136 262l-6 14M246 280l6 12", "#94603B", 6),
    face: [200, 202, 1.05], top: [200, 104, 1], arms: [[94, 220], [306, 220]], legs: [168, 232, 306], dark: true,
  },
  mango: {
    art: l("M206 104c-2-20 4-32 14-40", BR, 12) + p("M220 78c34-26 68-18 84 2-28 18-60 20-84-2z", GR) + p("M200 98c98-12 140 66 118 144-20 70-88 98-148 80-74-22-98-102-70-164 18-38 56-56 100-60z", "#F7A21B") + p("M318 242c-20 70-88 98-148 80 66-6 120-60 122-160 28 18 34 50 26 80z", "#F0642C") + l("M124 184q8-30 40-42", "#FFD27A", 14),
    face: [196, 206, 1.04], top: [196, 100, 0.98], arms: [[90, 222], [318, 222]], legs: [168, 232, 316],
  },
  drum: {
    art: p("M98 106h204c-28 52-38 74-38 100s10 48 38 100H98c28-52 38-74 38-100s-10-48-38-100z", "#A9591F") + l("M118 118c22 40 34 64 34 88s-12 48-34 88M282 118c-22 40-34 64-34 88s12 48 34 88M100 118c18 40 26 60 26 88s-8 48-26 88M300 118c-18 40-26 60-26 88s8 48 26 88", LIME, 5) + e(200, 104, 104, 20, W) + e(200, 104, 84, 13, "#EADFCB") + r(98, 296, 204, 24, W, 12),
    face: [200, 190, 0.92], top: [200, 96, 0.95], arms: [[136, 206], [264, 206]], legs: [168, 232, 318], dark: true,
  },
  slippers: {
    art: r(124, 58, 152, 274, W, 74) + r(136, 70, 128, 250, "#CBD5FF", 62) + l("M200 112C160 128 136 158 128 194M200 112c40 16 64 46 72 82", BLUE, 19) + c(200, 112, 11, N) + grid(6, (i) => l(`M${160 + (i % 3) * 34} ${290 + Math.floor(i / 3) * 14}h10`, "#9FB0FF", 5)),
    face: [200, 212, 0.98], top: [200, 66, 0.9], arms: [[126, 232], [274, 232]], legs: [172, 228, 326],
  },
  umbrella: {
    art: l("M200 200V372", "#8C8AA3", 13) + r(152, 362, 96, 26, N, 11) + p("M56 214C62 108 130 66 200 66s138 42 144 148q-36-26-72 0-36-26-72 0-36-26-72 0-36-26-72 0z", W) + p("M56 214C62 118 118 72 188 66c-34 34-58 84-60 148q-36-26-72 0zM344 214C338 118 282 72 212 66c34 34 58 84 60 148q36-26 72 0z", BLUE) + c(200, 62, 9, LIME),
    face: [200, 142, 0.86], top: [200, 74, 0.8], arms: [[194, 300], [206, 300]], legs: null, ground: 388, low: true,
  },
  meatpie: {
    art: p("M78 262C74 152 136 106 200 106s126 46 122 156q-122 46-244 0z", "#E3A249") + grid(9, (i) => c(84 + i * 29, 272 + 17 * Math.sin((i * Math.PI) / 8), 19, "#C98230")) + l("M126 178q14-32 44-42", "#F7CC84", 13) + l("M252 150l16 14M262 138l16 14", "#C98230", 6),
    face: [200, 194, 1.02], top: [200, 110, 1], arms: [[82, 228], [318, 228]], legs: [168, 232, 300],
  },
  yam: {
    art: p("M140 96h120c22 60 26 150 4 214-8 24-120 24-128 0-22-64-18-154 4-214z", BR) + e(200, 96, 60, 20, "#FFF3E0") + e(200, 96, 40, 11, "#F3DDBC") + l("M134 170l-14-8M134 268l-16 4M268 150l14-8M270 284l14 6M150 140q10 6 22 4M224 296q14 4 26-4M148 296q10 6 20 4", "#A8693F", 7),
    face: [200, 200, 0.98], top: [200, 92, 0.9], arms: [[128, 226], [272, 226]], legs: [172, 228, 318], dark: true,
  },
  torch: {
    art: p("M176 70L140 14h120l-36 56z", "rgba(255,240,140,.85)") + r(128, 62, 144, 268, "#4C5A92", 30) + r(178, 52, 44, 18, YE, 6) + r(144, 90, 112, 124, "#E9F6C4", 16) + grid(9, (i) => r(150 + (i % 3) * 36, 232 + Math.floor(i / 3) * 28, 28, 18, "#C9D2FF", 7)),
    face: [200, 136, 0.82], top: [200, 60, 0.8], arms: [[130, 220], [270, 220]], legs: [172, 228, 326], noHat: true,
  },
} satisfies Record<string, Body>

export type BodyId = keyof typeof BODIES

// ── Faces ───────────────────────────────────────────────────────────────────
const ball = (x: number, dx: number, dy: number, q = 21) =>
  c(x, 0, q, W, `stroke="${N}" stroke-width="5"`) + c(x + dx, dy, q * 0.5, N) + c(x + dx + 4, dy - 4, q * 0.17, W)
const STAR = "M0-23l6.500 15 16 1.500-12 11 3.500 16L0 12l-14 8.500 3.500-16-12-11 16-1.500z"

const EYES: ((ink: string) => string)[] = [
  () => ball(-30, 3, 2) + ball(30, -3, 2),
  () => ball(-30, -8, 0) + ball(30, -8, 0),
  () => ball(-30, 7, -8) + ball(30, 7, -8),
  () => ball(-30, 0, 6) + ball(30, 0, 6) + p("M-54-2a24 24 0 0 1 48 0zM6-2a24 24 0 0 1 48 0z", N),
  (ink) => l("M-48 8q18-26 36 0M12 8q18-26 36 0", ink, 9),
  (ink) => ball(-30, 5, 0) + l("M12 5q18-20 36 0", ink, 9),
  () => p("M-60-20h120q3 0 3 5c-2 32-16 42-34 42-15 0-23-12-25-28-1-6-7-6-8 0-2 16-10 28-25 28-18 0-32-10-34-42q0-5 3-5z", N) + l("M-46-8l12 18M16-8l12 18", "rgba(255,255,255,.55)", 6),
  () => ball(-32, 4, 2, 17) + ball(32, -4, 2, 17) + c(-32, 0, 29, "none", `stroke="${N}" stroke-width="7"`) + c(32, 0, 29, "none", `stroke="${N}" stroke-width="7"`) + l("M-5-3q5-5 10 0", N, 7),
  () => g("translate(-30 0)", p(STAR, LIME, `stroke="${N}" stroke-width="5" stroke-linejoin="round"`)) + g("translate(30 0)", p(STAR, LIME, `stroke="${N}" stroke-width="5" stroke-linejoin="round"`)),
  (ink) => ball(-30, 9, 1) + ball(30, 9, 1) + l("M-52-30l36 6M16-34q18-10 36 2", ink, 8),
  (ink) => ball(-30, 0, 0, 24) + ball(30, 0, 0, 16) + l("M12-28q18-10 34 0", ink, 8),
]

const MOUTHS: ((ink: string) => string)[] = [
  (ink) => l("M-22 40q22 22 44 0", ink, 8),
  () => p("M-28 36h56c0 26-12 38-28 38s-28-12-28-38z", N) + p("M-14 64q14-12 28 0-6 10-14 10t-14-10z", "#FF7C8E") + r(-20, 36, 40, 9, W, 3),
  (ink) => l("M-14 48q18 6 34-12", ink, 8),
  () => e(0, 50, 11, 14, N) + e(0, 56, 6, 6, "#FF7C8E"),
  () => r(-28, 36, 56, 24, W, 11, `stroke="${N}" stroke-width="5"`) + l("M-10 38v20M10 38v20M-26 48h52", N, 3),
  () => p("M-27 36h54q-2 28-27 28t-27-28z", N) + r(-21, 36, 17, 12, W, 2) + r(4, 36, 17, 12, W, 2),
  (ink) => l("M-18 46h34", ink, 8) + l("M10 46l40 14", "#E9C48B", 8),
  (ink) => l("M-22 40q22 16 44 0", ink, 8) + p("M-3 49h20v10a10 10 0 0 1-20 0z", "#FF7C8E", `stroke="${N}" stroke-width="4"`),
  (ink) => l("M-24 48q8-12 16 0t16 0 16 0", ink, 8),
]

// ── Hats, drawn upwards from the point where they sit ───────────────────────
const HATS: string[] = [
  "",
  p("M-66 8C-70-40-34-58 6-56c44 2 70 14 58 30-6 10-2 24 2 34z", BLUE) + l("M-52-6h104M-44-24h84", LIME, 6) + l("M-60 8H64", "#2338C9", 8),
  p("M0-66L84-36 0-6-84-36z", N, `stroke="${W}" stroke-width="3"`) + p("M-46-22v22q46 18 92 0v-22L0-6z", "#2A2060") + l("M70-38v34", LIME, 6) + p("M63-6h14l4 22H59z", LIME),
  p("M-58 6l-10-62 34 26L0-72l34 42 34-26-10 62z", YE, `stroke="${N}" stroke-width="4" stroke-linejoin="round"`) + c(0, -12, 7, RED) + c(-30, -10, 5, BLUE) + c(30, -10, 5, BLUE),
  p("M-60 4C-60-44-32-62 0-62S60-44 60 4z", YE) + r(-78, -4, 156, 16, "#F2A91C", 8) + r(-9, -66, 18, 62, "#F2A91C", 8),
  p("M-62-14C-74-52-30-66 0-66s74 14 62 52z", W) + r(-58, -20, 116, 18, N, 5) + p("M-58-4q58-14 116 0 4 18-14 18-44-12-88 0-18 0-14-18z", N) + c(0, -38, 11, YE),
  p("M-70-2c-16-40 40-66 84-52 36 10 66 26 58 44-4 10-40 12-70 10z", ZOBO, `stroke="${W}" stroke-width="3"`) + l("M8-56l4-14", ZOBO, 9) + l("M-52 4h84", N, 9),
  p("M-44 8v-34c-34-6-32-48 2-46 6-28 78-28 84 0 34-2 36 40 2 46V8z", W) + l("M-20-8v-14M0-8v-18M20-8v-14", "#C9D2FF", 6) + r(-46, -2, 92, 14, "#DDE3FF", 6),
  p("M-38 8L4-86 42 8z", LIME) + c(-6, -22, 7, BLUE) + c(12, -6, 7, RED) + c(6, -46, 6, W) + c(4, -88, 13, RED),
  l("M-104 74C-116-46 116-46 104 74", N, 13) + r(-122, 56, 34, 56, BLUE, 16) + r(88, 56, 34, 56, BLUE, 16),
  e(0, 2, 104, 18, "#E3B563") + p("M-54 0c0-50 24-60 54-60s54 10 54 60z", "#F1CC82") + r(-55, -16, 110, 14, RED, 4),
  p("M-46-6c0-46 16-54 46-54s46 8 46 54l28 18H-74z", LIME) + l("M-46-8h92", "#A9C81E", 7) + c(-14, -34, 6, BLUE) + c(16, -26, 5, BLUE),
  p("M-54 8v-44q54-24 108 0V8q-54 12-108 0z", RED) + l("M-54-2q54 12 108 0", YE, 7) + p("M38-34C36-78 56-98 74-102c4 28-8 58-30 72z", W, `stroke="${N}" stroke-width="3"`),
  p("M0-14C-22-58-74-52-66-16c4 24 44 22 66 2zM0-14C22-58 74-52 66-16c-4 24-44 22-66 2z", "#FF7CA8") + c(0, -12, 14, "#E0447C"),
]

// ── Things to hold, drawn from the hand ─────────────────────────────────────
const PROPS: string[] = [
  "",
  l("M0 22V-84", W, 9) + p("M4-84h62l-14 18 14 18H4z", LIME, `stroke="${N}" stroke-width="3"`),
  g("rotate(-24)", l("M0 14V-44M0-4h-18M0 10h-14", YE, 12) + c(0, -62, 20, "none", `stroke="${YE}" stroke-width="11"`)),
  g("rotate(18)", l("M0 18v-34", N, 14) + c(0, -38, 21, "#8C8AA3") + l("M-14-46h28M-18-36h36", "#C7C6D6", 4)),
  g("rotate(-8)", p("M-8-22L52-60v72L-8-6z", W, `stroke="${N}" stroke-width="4" stroke-linejoin="round"`) + r(-24, -26, 20, 24, RED, 6) + l("M64-38l14-8M66-22h16M64-6l14 8", YE, 6)),
  g("rotate(14)", l("M0 20v-62", "#B9692A", 11) + e(0, -58, 18, 24, "#B9692A") + e(0, -60, 11, 16, "#D98A3C")),
  g("translate(0 24)", r(-34, 0, 68, 48, "#8A3F16", 9, `stroke="${N}" stroke-width="4"`) + l("M-12 0v-10h24V0", N, 6) + r(-6, 18, 12, 12, YE, 3)),
  g("rotate(26)", l("M0 20v-34", N, 13) + c(0, -40, 26, "rgba(221,227,255,.92)", `stroke="${N}" stroke-width="8"`) + l("M-10-46q4-8 12-8", W, 5)),
  p("M-22-62h44v18q0 26-22 30-22-4-22-30z", YE, `stroke="${N}" stroke-width="4"`) + l("M-24-54h-10q0 20 14 22M24-54h10q0 20-14 22", YE, 7) + r(-6, -16, 12, 14, YE) + r(-18, -6, 36, 12, N, 4),
  g("rotate(16)", l("M0 18v-24", BR, 11) + c(0, -40, 34, RED) + l("M0-8V-72M-24-18l-6-34M24-18l6-34", LIME, 5)),
  g("rotate(12)", r(-19, -58, 38, 66, N, 8, `stroke="${W}" stroke-width="3"`) + r(-13, -50, 26, 44, "#7E90FF", 3)),
  g("rotate(-10)", l("M0 20v-34", "#E9C48B", 8) + c(0, -34, 15, "#8A3F16") + c(0, -60, 15, "#9A4A1B") + l("M0-76v-10", "#E9C48B", 8)),
]

export const COUNTS = { eyes: EYES.length, mouths: MOUTHS.length, hats: HATS.length, props: PROPS.length, poses: 4, shoes: 4 }

export type Look = { body: BodyId; eyes: number; mouth: number; hat: number; prop: number; pose: number; shoes: number; cheeks: boolean }

/** One character in a 400 x 440 box. `light` = drawn on a dark background. */
export function character(look: Look, light: boolean): string {
  const b: Body = BODIES[look.body]
  const limb = light ? W : N
  const [[ax, ay], [bx, by]] = b.arms
  const hand = (x: number, y: number) => c(x, y, 16, W, light ? "" : `stroke="${N}" stroke-width="6"`)
  const up = (x: number, y: number, s: 1 | -1) => ({ d: `M${x} ${y}c${s * 44} 10 ${s * 50}-26 ${s * 46}-62`, at: [x + s * 46, y - 68] as const })
  const hip = (x: number, y: number, s: 1 | -1) => ({ d: `M${x} ${y}c${s * 52} 4 ${s * 50} 50 ${s * 12} 58`, at: [x + s * 10, y + 60] as const })
  const out = (x: number, y: number, s: 1 | -1) => ({ d: `M${x} ${y}q${s * 34} 6 ${s * 52} 30`, at: [x + s * 54, y + 34] as const })
  const left = b.low ? out(ax, ay, -1) : [hip, up, out, up][look.pose](ax, ay, -1)
  // Whatever is held must be seen, so that arm is always up.
  const right = b.low ? out(bx, by, 1) : look.prop ? up(bx, by, 1) : [up, hip, up, up][look.pose](bx, by, 1)
  const shoe = [light ? W : N, LIME, RED, BLUE][look.shoes]
  const legs = b.legs
    ? [[b.legs[0], -1], [b.legs[1], 1]].map(([x, s]) => l(`M${x} ${b.legs![2] - 8}V372`, limb, 12) + p(`M${x - s * 9} 388v-13q${s * 6}-9 ${s * 17}-9 22 0 ${s * 26} 22z`.replace("22 0", `${s * 22} 0`), shoe, light || look.shoes ? "" : `stroke="${N}" stroke-width="2"`)).join("")
    : ""
  const ink = b.dark ? W : N
  const [fx, fy, fs] = b.face
  const [tx, ty, ts] = b.top
  const cheeks = look.cheeks ? e(-56, 30, 12, 8, "rgba(255,120,150,.6)") + e(56, 30, 12, 8, "rgba(255,120,150,.6)") : ""
  return (
    e(200, b.ground ?? 392, 112, 12, light ? "rgba(0,0,0,.24)" : "rgba(16,10,48,.16)") +
    legs +
    l(left.d, limb, 12) +
    l(right.d, limb, 12) +
    b.art +
    g(`translate(${fx} ${fy}) scale(${fs})`, cheeks + MOUTHS[look.mouth](ink) + EYES[look.eyes](ink)) +
    (look.hat && !b.noHat ? g(`translate(${tx} ${ty}) scale(${ts})`, HATS[look.hat]) : "") +
    (look.prop ? g(`translate(${right.at[0]} ${right.at[1]})`, PROPS[look.prop]) : "") +
    hand(left.at[0], left.at[1]) +
    hand(right.at[0], right.at[1])
  )
}

export const BOX = "-50 -50 500 460"
export const characterSvg = (look: Look, light: boolean, size = 880) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${BOX}" width="${size}" height="${Math.round(size * 0.92)}">${character(look, light)}</svg>`
export const PALETTE = { N, W, BLUE, LIME, ZOBO, PALE }
