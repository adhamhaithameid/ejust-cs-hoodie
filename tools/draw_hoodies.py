"""Draws flat hoodie mockups (SVG) for the E-JUST CS vote page."""
import os, sys, html

OUT = sys.argv[1]
RED, INK, WHITE = "#E3242B", "#141414", "#FFFFFF"
MONO = "ui-monospace, Menlo, Consolas, 'Courier New', monospace"
SANS = "'Arial Black', 'Helvetica Neue', Arial, sans-serif"
SERIF = "Georgia, 'Times New Roman', serif"
JP = "'Hiragino Sans', 'Yu Gothic', 'Noto Sans CJK JP', 'Noto Sans JP', sans-serif"

def mix(c, t, a):
    c = [int(c[i:i+2], 16) for i in (1, 3, 5)]
    t = [int(t[i:i+2], 16) for i in (1, 3, 5)]
    return "#%02X%02X%02X" % tuple(round(x + (y - x) * a) for x, y in zip(c, t))

def lum(c):
    r, g, b = (int(c[i:i+2], 16) for i in (1, 3, 5))
    return 0.299 * r + 0.587 * g + 0.114 * b

def edge(c):  # seam colour that shows on dark and light fabric
    return mix(c, "#FFFFFF", .18) if lum(c) < 60 else mix(c, "#000000", .22)

def flip(path_pts):
    return [(400 - x, y) for x, y in path_pts]

def poly(pts):
    return "M" + " L".join("%g,%g" % p for p in pts) + " Z"

L_SLEEVE = "M122,112 C96,118 84,140 78,176 L60,318 L97,326 L111,200 Z"
R_SLEEVE = "M278,112 C304,118 316,140 322,176 L340,318 L303,326 L289,200 Z"
L_CUFF = poly([(60, 318), (97, 326), (95, 344), (58, 336)])
R_CUFF = poly(flip([(60, 318), (97, 326), (95, 344), (58, 336)]))
BODY = "M120,112 C152,103 248,103 280,112 L296,338 L104,338 Z"
BAND = poly([(104, 338), (296, 338), (294, 360), (106, 360)])
HOOD_BACK = "M140,120 C132,70 160,38 200,36 C240,38 268,70 260,120 Z"
HOOD_OPEN = "M160,121 C158,82 176,60 200,58 C224,60 242,82 240,121 C226,134 174,134 160,121 Z"
HOOD_FLAT = "M146,114 C142,70 168,46 200,44 C232,46 258,70 254,114 C246,152 222,166 200,168 C178,166 154,152 146,114 Z"
POCKET = poly([(146, 262), (254, 262), (270, 330), (130, 330)])

def hoodie(slug, body, print_svg="", *, lining=None, sleeves=None, hood=None,
           cuffs=None, cords=None, back=False, zip=None, pocket=True, extra_under=""):
    sleeves = sleeves or body
    hood = hood or body
    lining = lining or mix(hood, "#000000", .25)
    cuffs = cuffs or sleeves
    cords = cords or (mix(body, "#FFFFFF", .55) if lum(body) < 90 else mix(body, "#000000", .35))
    e, es = edge(body), edge(sleeves)
    s = ['<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400" width="600" height="600">',
         '<rect width="400" height="400" fill="#FFFFFF"/>',
         '<g stroke-linejoin="round">']
    s.append('<path d="%s" fill="%s" stroke="%s" stroke-width="1.5"/>' % (L_SLEEVE, sleeves, es))
    s.append('<path d="%s" fill="%s" stroke="%s" stroke-width="1.5"/>' % (R_SLEEVE, sleeves, es))
    s.append('<path d="%s" fill="%s" stroke="%s" stroke-width="1.5"/>' % (L_CUFF, mix(cuffs, "#000000", .1), es))
    s.append('<path d="%s" fill="%s" stroke="%s" stroke-width="1.5"/>' % (R_CUFF, mix(cuffs, "#000000", .1), es))
    if not back:
        s.append('<path d="%s" fill="%s" stroke="%s" stroke-width="1.5"/>' % (HOOD_BACK, mix(hood, "#000000", .12), edge(hood)))
    s.append('<path d="%s" fill="%s" stroke="%s" stroke-width="1.5"/>' % (BODY, body, e))
    s.append(extra_under)
    s.append('<path d="%s" fill="%s" stroke="%s" stroke-width="1.5"/>' % (BAND, mix(body, "#000000", .1), e))
    if back:
        s.append('<path d="%s" fill="%s" stroke="%s" stroke-width="1.5"/>' % (HOOD_FLAT, mix(hood, "#000000", .08), edge(hood)))
        s.append('<path d="M168,120 C176,140 224,140 232,120" fill="none" stroke="%s" stroke-width="1.2"/>' % edge(hood))
    else:
        s.append('<path d="%s" fill="%s" stroke="%s" stroke-width="1.5"/>' % (HOOD_OPEN, lining, edge(hood)))
        if zip:
            s.append('<line x1="200" y1="128" x2="200" y2="%d" stroke="%s" stroke-width="4"/>' % (zip, mix(body, "#000000", .35) if lum(body) > 60 else "#9A9A9A"))
            s.append('<line x1="200" y1="128" x2="200" y2="%d" stroke="%s" stroke-width="1.2" stroke-dasharray="2 2"/>' % (zip, "#D0D0D0" if lum(body) < 60 else "#555555"))
            s.append('<rect x="196" y="128" width="8" height="14" rx="2" fill="#B8B8B8"/>')
        if pocket:
            if zip == 338:
                s.append('<path d="M140,262 L192,262 L192,330 L128,330 Z M260,262 L208,262 L208,330 L272,330 Z" fill="none" stroke="%s" stroke-width="1.5"/>' % e)
            else:
                s.append('<path d="%s" fill="none" stroke="%s" stroke-width="1.5"/>' % (POCKET, e))
        s.append('<path d="M184,126 L182,162 M216,126 L218,162" stroke="%s" stroke-width="3" stroke-linecap="round" fill="none"/>' % cords)
    s.append('</g>')
    s.append(print_svg)
    if back:
        s.append('<text x="384" y="388" text-anchor="end" font-family="system-ui, sans-serif" font-size="13" fill="#8A847C">back</text>')
    s.append('</svg>')
    with open(os.path.join(OUT, slug + ".svg"), "w") as f:
        f.write("\n".join(x for x in s if x))

def t(x, y, txt, size, fill, font=SANS, weight="700", anchor="middle", extra=""):
    return '<text x="%g" y="%g" text-anchor="%s" font-family="%s" font-size="%g" font-weight="%s" fill="%s" %s>%s</text>' % (
        x, y, anchor, html.escape(font, quote=True), size, weight, fill, extra, html.escape(txt))

def arch(txt, cx, cy, r, size, fill, font=SANS, ls=2, pid="a"):
    return ('<defs><path id="%s" d="M%g,%g A%g,%g 0 0 1 %g,%g"/></defs>' % (pid, cx - r, cy, r, r, cx + r, cy) +
            '<text font-family="%s" font-size="%g" font-weight="800" fill="%s" letter-spacing="%g"><textPath href="#%s" startOffset="50%%" text-anchor="middle">%s</textPath></text>'
            % (html.escape(font, quote=True), size, fill, ls, pid, html.escape(txt)))

# ---------- E-JUST CS concepts ----------
hoodie("c-hinomaru", INK,
       '<circle cx="200" cy="190" r="38" fill="%s"/>' % RED +
       t(200, 199, "</>", 26, WHITE, MONO) +
       t(200, 252, "E-JUST  COMPUTER SCIENCE", 9.5, WHITE, SANS, extra='letter-spacing="1.5"'),
       lining=RED)

hoodie("c-terminal", INK,
       t(146, 196, "ejust@cs:~$", 17, RED, MONO, anchor="start") +
       t(146, 218, "make future", 17, WHITE, MONO, anchor="start") +
       '<rect x="146" y="226" width="10" height="16" fill="%s"/>' % WHITE)

hoodie("c-hello", "#F1EFEA",
       t(200, 192, "Hello, World!", 22, INK, MONO) +
       t(200, 218, "こんにちは、世界", 17, RED, JP, "600") +
       t(200, 244, "أهلاً بالعالم", 19, INK, "'Geeza Pro', 'Noto Naskh Arabic', Tahoma, sans-serif", "600"),
       lining=RED)

hoodie("c-varsity", RED,
       arch("E-JUST", 200, 236, 64, 30, WHITE, pid="v1", ls=3) +
       t(200, 250, "CSE", 26, INK, SANS, "900", extra='stroke="%s" stroke-width="1.5" letter-spacing="4"' % WHITE) +
       t(200, 266, "E-JUST · ALEXANDRIA", 8, WHITE, SANS, extra='letter-spacing="1.2"'),
       lining=INK, cords=WHITE)

rows = ["01000101 00101101", "01001010 01010101", "01010011 01010100"]
hoodie("c-binary", "#B9B8B3",
       t(200, 222, "CS", 60, INK, SANS, "900") +
       "".join(t(200, 240 + i * 11, r, 9, mix(INK, "#B9B8B3", .2), MONO, "400") for i, r in enumerate(rows)),
       lining=INK, cords=INK)

jp = "計算機科学"
hoodie("c-katakana", INK,
       "".join(t(160, 158 + i * 24, ch, 20, RED, JP, "700") for i, ch in enumerate(jp)) +
       t(242, 176, "E-JUST", 13, WHITE, SANS) + t(242, 192, "CS", 13, WHITE, SANS),
       lining="#2A2A2A")

def pyramid():
    out, px, top, left = [], 7, 160, 200
    for row in range(9):
        y = top + row * px
        for col in range(-row, row + 1):
            x = left + col * px - px / 2
            shade = "#C8962E" if (col + row) % 3 == 0 else "#E0B04A"
            if col > 0: shade = mix(shade, "#000000", .25)
            out.append('<rect x="%g" y="%g" width="%g" height="%g" fill="%s"/>' % (x, y, px, px, shade))
    sun = '<circle cx="244" cy="146" r="11" fill="%s"/>' % RED
    return "".join(out) + sun + t(200, 244, "E-JUST CS", 14, INK, MONO, "700") + t(200, 258, "BUILT IN EGYPT", 8, mix(INK, "#E8DCC4", .35), SANS, extra='letter-spacing="1.5"')
hoodie("c-pyramid", "#E8DCC4", pyramid(), lining=RED, cords=INK)

def gitgraph():
    c = mix(RED, "#FFFFFF", .0)
    out = ['<path d="M170,182 L170,318" stroke="%s" stroke-width="3"/>' % WHITE,
           '<path d="M170,214 C196,222 196,236 196,250 L196,266 C196,280 182,288 170,294" stroke="%s" stroke-width="3" fill="none"/>' % RED]
    for y, label in [(190, "init: first year"), (222, "data structures"), (254, ""), (294, "merge: graduation")]:
        out.append('<circle cx="170" cy="%d" r="6" fill="%s" stroke="%s" stroke-width="2"/>' % (y, INK, WHITE))
        if label: out.append(t(184, y + 4, label, 10, WHITE, MONO, "400", anchor="start"))
    out.append('<circle cx="196" cy="258" r="6" fill="%s" stroke="%s" stroke-width="2"/>' % (INK, RED))
    out.append(t(208, 262, "feature/ai", 10, RED, MONO, "400", anchor="start"))
    out.append(t(200, 330, "git log --e-just-cs", 11, mix(WHITE, INK, .3), MONO, "400"))
    return "".join(out)
hoodie("c-gitgraph", INK, gitgraph(), back=True)

hoodie("c-classyear", "#1D1D1F",
       t(200, 212, "E-JUST", 40, WHITE, SANS, "900", extra='letter-spacing="2"') +
       t(200, 240, "COMPUTER SCIENCE", 13, RED, SANS, extra='letter-spacing="3"') +
       '<line x1="150" y1="256" x2="250" y2="256" stroke="%s" stroke-width="1.5"/>' % WHITE +
       t(200, 282, "CLASS OF 20XX", 15, WHITE, MONO, "700") +
       t(200, 302, "the year goes here", 9, "#8A8A8A", MONO, "400"),
       back=True)

hoodie("c-minimal", INK,
       '<circle cx="242" cy="164" r="4" fill="%s"/>' % RED + t(250, 168, "e-just cs", 11, WHITE, MONO, "500", anchor="start"),
       lining=RED, cords=RED)

def circuit():
    c = RED
    D = 18
    p = ['M200,150 L200,176', 'M200,176 L170,196 L170,232', 'M200,176 L230,196 L230,232',
         'M200,176 L200,240', 'M150,214 L170,214', 'M230,214 L250,214']
    out = ['<path d="%s" stroke="%s" stroke-width="2.5" fill="none" stroke-linecap="round"/>' % (d, c) for d in p]
    for x, y in [(200, 150), (170, 232), (230, 232), (200, 240), (150, 214), (250, 214)]:
        out.append('<circle cx="%d" cy="%d" r="4.5" fill="%s" stroke="%s" stroke-width="2"/>' % (x, y, INK, c))
    out.append('<rect x="186" y="168" width="28" height="18" rx="2" fill="%s"/>' % c)
    out.append(t(200, 181, "CS", 11, WHITE, SANS, "900"))
    out.append(t(200, 262, "E-JUST", 12, WHITE, SANS, extra='letter-spacing="2"'))
    return '<g transform="translate(0,%d)">' % D + "".join(out) + '</g>'
hoodie("c-circuit", INK, circuit(), lining="#2A2A2A")

# ---------- General hoodie styles ----------
NAVY, GREY = "#1E2A44", "#B9B8B3"
hoodie("s-embroidery", NAVY,
       t(236, 168, "E-JUST", 12, WHITE, SERIF, "700", anchor="start") +
       t(236, 181, "Computer Science", 7.5, mix(WHITE, NAVY, .25), SERIF, "400", anchor="start"))

hoodie("s-colorblock", GREY,
       t(200, 202, "E-JUST", 22, INK, SANS, "900") + t(200, 218, "COMPUTER SCIENCE", 9, INK, SANS, extra='letter-spacing="1.5"'),
       sleeves=RED, hood=RED, lining=RED, cuffs=RED)

hoodie("s-contrast-hood", INK,
       t(200, 200, "E-JUST CS", 18, WHITE, SANS, "900"),
       lining=RED, cords=RED)

def sleeve_text(txt, color):
    return ('<text transform="translate(86,210) rotate(96)" text-anchor="middle" font-family="%s" font-size="11" font-weight="800" fill="%s" letter-spacing="2">%s</text>'
            % (html.escape(SANS, quote=True), color, html.escape(txt)))
hoodie("s-sleeve-print", INK,
       sleeve_text("COMPUTER SCIENCE", RED) + '<circle cx="240" cy="166" r="3.5" fill="%s"/>' % RED +
       t(248, 170, "E-JUST", 11, WHITE, SANS, anchor="start"))

hoodie("s-big-back", "#2B2B2E",
       t(200, 214, "COMPUTER", 34, WHITE, SANS, "900") +
       t(200, 252, "SCIENCE", 34, RED, SANS, "900") +
       t(200, 280, "E-JUST · EGYPT · JAPAN", 10, mix(WHITE, "#2B2B2E", .25), SANS, extra='letter-spacing="2"'),
       back=True)

hoodie("s-full-zip", "#F1EFEA",
       t(156, 190, "E-JUST", 13, INK, SANS, anchor="middle") +
       t(244, 190, "CS", 13, RED, SANS, anchor="middle"),
       zip=338, lining=INK, cords=INK)

hoodie("s-half-zip", "#5B5F66",
       t(232, 176, "E-JUST CS", 10, WHITE, SANS, anchor="start"),
       zip=196, lining="#3E4147", cords=WHITE)

def speckle(color, seed=7, n=90, box=(140, 170, 260, 262)):
    import random
    r = random.Random(seed)
    return "".join('<rect x="%.1f" y="%.1f" width="%.1f" height="%.1f" fill="%s"/>' % (
        r.uniform(box[0], box[2]), r.uniform(box[1], box[3]), r.uniform(1, 3), r.uniform(.6, 1.4), color) for _ in range(n))
hoodie("s-washed", "#4A4844",
       arch("E-JUST", 200, 238, 62, 28, "#EFE6D2", font=SERIF, pid="w1", ls=2) +
       t(200, 254, "COMPUTER SCIENCE", 10, "#EFE6D2", SERIF, extra='letter-spacing="2"') +
       speckle("#4A4844"),
       lining="#3A3835")

hoodie("s-tonal", "#151517",
       t(200, 214, "E-JUST", 40, "#2A2A2F", SANS, "900", extra='stroke="#3A3A41" stroke-width="1" letter-spacing="1"'),
       lining="#1E1E22", cords="#2E2E33")

hoodie("s-varsity-patch", "#F1EFEA",
       '<rect x="168" y="150" width="64" height="74" rx="8" fill="%s" stroke="%s" stroke-width="3" stroke-dasharray="4 2"/>' % (RED, WHITE) +
       t(200, 208, "E", 58, WHITE, SERIF, "900"),
       extra_under=('<path d="M70,250 L104,256 L102,266 L68,260 Z M66,270 L101,276 L100,286 L64,280 Z" fill="%s"/>' % RED +
                    '<path d="M330,250 L296,256 L298,266 L332,260 Z M334,270 L299,276 L300,286 L336,280 Z" fill="%s"/>' % RED),
       lining=RED, cords=INK)
print("ok")
