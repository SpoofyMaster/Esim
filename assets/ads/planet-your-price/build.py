"""Builds the "Your planet, your price" ad (9:16 master) from the Higgsfield shots,
real app screenshots and text overlays drawn with Pillow. Run: python3 build.py [outfile]"""
import os, subprocess, sys
from PIL import Image, ImageDraw, ImageFilter, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
SHOTS, SCREENS, WORK = (os.path.join(HERE, d) for d in ("shots", "app-screens", "work"))
os.makedirs(WORK, exist_ok=True)
W, H, FPS = 1080, 1920, 30
FONTS = os.path.expanduser("~/Projects/Esim-pr1/node_modules/.pnpm/@expo-google-fonts+sora@0.4.2/node_modules/@expo-google-fonts/sora")
def font(weight, size):
    return ImageFont.truetype(f"{FONTS}/{weight}/Sora_{weight}.ttf", size)
BOLD, SEMI, REG = "800ExtraBold", "600SemiBold", "400Regular"
BLUE, CYAN, SPACE, WHITE = (0, 87, 255), (57, 198, 255), (2, 11, 31), (255, 255, 255)
LOGO = os.path.expanduser("~/Projects/Esim-pr1/apps/web/public/brand/logo-512.png")


def canvas():
    return Image.new("RGBA", (W, H), (0, 0, 0, 0))


def text_center(d, y, txt, f, fill=WHITE, shadow=True):
    w = d.textlength(txt, font=f)
    x = (W - w) / 2
    if shadow:
        for dx, dy in ((0, 4), (0, 6)):
            d.text((x + dx, y + dy), txt, font=f, fill=(0, 0, 0, 110))
    d.text((x, y), txt, font=f, fill=fill)


def headline(lines, y=330, size=96, sub=None):
    im = canvas()
    # soft dark gradient at the top so white text reads on any shot
    grad = Image.new("L", (1, H), 0)
    for yy in range(H):
        grad.putpixel((0, yy), int(150 * max(0, 1 - yy / 900)))
    shade = Image.new("RGBA", (W, H), (0, 0, 0, 255))
    shade.putalpha(grad.resize((W, H)))
    im = Image.alpha_composite(im, shade)
    d = ImageDraw.Draw(im)
    f = font(BOLD, size)
    for i, ln in enumerate(lines):
        text_center(d, y + i * int(size * 1.15), ln, f)
    if sub:
        text_center(d, y + len(lines) * int(size * 1.15) + 20, sub, font(SEMI, 46), fill=(220, 235, 255))
    return im


def price_row(currency):
    src = Image.open(os.path.join(SCREENS, f"home-{currency}.png")).convert("RGBA")
    row = src.crop((60, 1458, 1146, 1685))
    mask = Image.new("L", row.size, 0)
    ImageDraw.Draw(mask).rounded_rectangle((0, 0, row.size[0] - 1, row.size[1] - 1), radius=70, fill=255)
    row.putalpha(mask)
    scale = 940 / row.size[0]
    return row.resize((940, int(row.size[1] * scale)), Image.LANCZOS)


def city_overlay(city, symbol, currency):
    im = headline([symbol], y=300, size=150, sub=city)
    row = price_row(currency)
    shadow = Image.new("RGBA", (row.size[0] + 80, row.size[1] + 80), (0, 0, 0, 0))
    ImageDraw.Draw(shadow).rounded_rectangle((40, 50, row.size[0] + 40, row.size[1] + 40), radius=70, fill=(0, 0, 0, 120))
    shadow = shadow.filter(ImageFilter.GaussianBlur(18))
    x, y = (W - row.size[0]) // 2, 1080
    im.alpha_composite(shadow, (x - 40, y - 40))
    im.alpha_composite(row, (x, y))
    tag = font(SEMI, 30)
    d = ImageDraw.Draw(im)
    text_center(d, y + row.size[1] + 22, "Real BleuSIM app price", tag, fill=(235, 242, 255))
    return im


def phone_still(currency, bg_frame):
    bg = Image.open(bg_frame).convert("RGBA").resize((W, H)).filter(ImageFilter.GaussianBlur(28))
    bg = Image.alpha_composite(bg, Image.new("RGBA", (W, H), (2, 11, 31, 120)))
    shot = Image.open(os.path.join(SCREENS, f"home-{currency}.png")).convert("RGBA")
    ph = int(1330)
    pw = int(shot.size[0] * ph / shot.size[1])
    shot = shot.resize((pw, ph), Image.LANCZOS)
    m = Image.new("L", shot.size, 0)
    ImageDraw.Draw(m).rounded_rectangle((0, 0, pw - 1, ph - 1), radius=70, fill=255)
    frame = Image.new("RGBA", (pw + 28, ph + 28), (0, 0, 0, 0))
    ImageDraw.Draw(frame).rounded_rectangle((0, 0, pw + 27, ph + 27), radius=82, fill=(12, 16, 26, 255))
    frame.paste(shot, (14, 14), m)
    x, y = (W - frame.size[0]) // 2, 470
    sh = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    ImageDraw.Draw(sh).rounded_rectangle((x + 10, y + 30, x + frame.size[0] + 10, y + frame.size[1] + 30), radius=82, fill=(0, 0, 0, 150))
    bg = Image.alpha_composite(bg, sh.filter(ImageFilter.GaussianBlur(30)))
    bg.alpha_composite(frame, (x, y))
    d = ImageDraw.Draw(bg)
    text_center(d, 200, "Prices in", font(BOLD, 84))
    text_center(d, 305, "your currency", font(BOLD, 84), fill=(140, 215, 255))
    return bg


def end_card(bg_frame):
    bg = Image.open(bg_frame).convert("RGBA").resize((W, H))
    bg = Image.alpha_composite(bg, Image.new("RGBA", (W, H), (2, 11, 31, 175)))
    logo = Image.open(LOGO).convert("RGBA").resize((300, 300), Image.LANCZOS)
    bg.alpha_composite(logo, ((W - 300) // 2, 430))
    d = ImageDraw.Draw(bg)
    text_center(d, 780, "BleuSIM", font(BOLD, 120))
    text_center(d, 950, "One planet.", font(SEMI, 60), fill=(220, 235, 255))
    text_center(d, 1030, "Endless connections.", font(SEMI, 60), fill=(140, 215, 255))
    # call-to-action pill
    f = font(BOLD, 48)
    label = "Get the app on the App Store"
    tw = d.textlength(label, font=f)
    pw, ph = int(tw + 120), 120
    x, y = (W - pw) // 2, 1200
    d.rounded_rectangle((x, y, x + pw, y + ph), radius=60, fill=WHITE)
    d.text((x + 60, y + 30), label, font=f, fill=BLUE)
    text_center(d, 1360, "bleusim.com", font(SEMI, 50), fill=WHITE)
    text_center(d, 1460, "9 currencies · 7 languages · 190+ destinations", font(REG, 32), fill=(200, 215, 240), shadow=False)
    text_center(d, 1520, "Scenes generated with AI. Prices shown in the BleuSIM app, Dec 2026.", font(REG, 24), fill=(150, 165, 195), shadow=False)
    return bg


def run(cmd):
    subprocess.run(cmd, check=True)


def frame_at(video, t, out):
    run(["ffmpeg", "-v", "error", "-y", "-ss", str(t), "-i", video, "-frames:v", "1", "-vf", f"scale={W}:{H}", out])
    return out


ENC = ["-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p", "-r", str(FPS), "-an"]


def clip(name, video, start, dur, overlay=None, zoom=False):
    out = os.path.join(WORK, f"{name}.mp4")
    vf = f"scale={W}:{H},setsar=1,fps={FPS}"
    if zoom:
        vf += f",scale={int(W*1.08)}:{int(H*1.08)},crop={W}:{H}:'(iw-ow)/2':'(ih-oh)/2'"
    inputs = ["-ss", str(start), "-t", str(dur), "-i", video]
    if overlay:
        p = os.path.join(WORK, f"{name}.png"); overlay.save(p)
        inputs += ["-i", p]
        fc = f"[0:v]{vf}[b];[b][1:v]overlay=0:0:format=auto,format=yuv420p[v]"
        run(["ffmpeg", "-v", "error", "-y", *inputs, "-filter_complex", fc, "-map", "[v]", "-t", str(dur), *ENC, out])
    else:
        run(["ffmpeg", "-v", "error", "-y", *inputs, "-vf", vf, "-t", str(dur), *ENC, out])
    return out


def still(name, image, dur):
    p = os.path.join(WORK, f"{name}.png"); image.convert("RGB").save(p)
    out = os.path.join(WORK, f"{name}.mp4")
    frames = int(dur * FPS)
    vf = (f"scale={W*2}:{H*2},zoompan=z='min(1+0.0006*on,1.04)':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)'"
          f":d={frames}:s={W}x{H}:fps={FPS},format=yuv420p")
    run(["ffmpeg", "-v", "error", "-y", "-loop", "1", "-i", p, "-vf", vf, "-frames:v", str(frames), *ENC, out])
    return out


def S(n):
    return os.path.join(SHOTS, n)


def main(outfile):
    parts = [
        clip("01-planet-a", S("1-planet.mp4"), 0.0, 1.4, headline(["One planet."])),
        clip("02-planet-b", S("1-planet.mp4"), 1.4, 1.4, headline(["Your price."])),
        clip("03-zurich", S("2-zurich.mp4"), 0.4, 2.5, city_overlay("Zürich", "CHF", "CHF")),
        still("04-phone", phone_still("CHF", frame_at(S("2-zurich.mp4"), 3.0, os.path.join(WORK, "zurich-frame.png"))), 2.0),
        clip("05-london", S("3-london.mp4"), 1.6, 1.4, city_overlay("London", "£", "GBP")),
        clip("06-sydney", S("4-sydney.mp4"), 1.6, 1.4, city_overlay("Sydney", "A$", "AUD")),
        clip("07-mexico", S("5-mexico.mp4"), 1.6, 1.4, city_overlay("Mexico City", "MXN", "MXN")),
        clip("08-stockholm", S("6-stockholm.mp4"), 1.6, 1.4, city_overlay("Stockholm", "kr", "SEK")),
        clip("09-finale-a", S("7-finale.mp4"), 0.0, 2.6, headline(["9 currencies.", "Picked for you."], sub="7 languages · 190+ destinations")),
        clip("10-finale-b", S("7-finale.mp4"), 2.6, 2.6, headline(["Pay your way."], sub="Apple Pay · Google Pay · card")),
        still("11-end", end_card(frame_at(S("7-finale.mp4"), 5.1, os.path.join(WORK, "planet-frame.png"))), 3.2),
    ]
    lst = os.path.join(WORK, "list.txt")
    with open(lst, "w") as fh:
        fh.writelines(f"file '{p}'\n" for p in parts)
    run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", lst, "-c", "copy", "-movflags", "+faststart", outfile])
    print("wrote", outfile)


if __name__ == "__main__":
    main(sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, "bleusim-your-price-9x16-v1-silent.mp4"))
