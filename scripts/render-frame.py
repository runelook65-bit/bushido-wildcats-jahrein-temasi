#!/usr/bin/env python3
"""Bushido Wildcats — Chrome theme_frame (logo sağda, minimal altın çizgiler)."""
from pathlib import Path
import math
import random

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / 'images' / 'frame.png'
LOGO = ROOT / 'images' / 'logo.png'

W, H = 1920, 46

COL = {
    'deep':    (5, 4, 3),
    'frame':   (5, 4, 3),
    'toolbar': (18, 14, 10),
    'gold':    (200, 168, 75),
    'gold_hi': (255, 216, 140),
    'gold_lo': (122, 92, 40),
    'gold_dim': (74, 56, 32),
}


def lerp(a, b, t):
    return tuple(int(a[i] + (b[i] - a[i]) * t) for i in range(3))


def rgba(c, a):
    return (*c, max(0, min(255, int(a))))


def load_font(size, bold=False):
    candidates = [
        'C:/Windows/Fonts/cinzel-bold.ttf',
        'C:/Windows/Fonts/CINBDBD.TTF',
        'C:/Windows/Fonts/georgiab.ttf',
        'C:/Windows/Fonts/arialbd.ttf' if bold else 'C:/Windows/Fonts/arial.ttf',
    ]
    for path in candidates:
        if Path(path).exists():
            return ImageFont.truetype(path, size)
    return ImageFont.load_default()


def base_gradient():
    img = Image.new('RGB', (W, H), COL['frame'])
    px = img.load()
    rx = W - 120
    for y in range(H):
        for x in range(W):
            t_y = y / max(H - 1, 1)
            base = lerp(COL['frame'], COL['toolbar'], t_y ** 0.85)
            # Sağ köşede hafif ışıma (logo alanı)
            dist = math.hypot(x - rx, y - H / 2)
            glow = max(0, 1 - dist / 200) ** 2
            base = lerp(base, (28, 22, 14), glow * 0.18)
            px[x, y] = base
    return img


def draw_diagonal_scratches(layer):
    """Ekran görüntüsündeki ince çapraz altın çizgiler."""
    d = ImageDraw.Draw(layer)
    random.seed(31)
    for _ in range(36):
        x0 = random.randint(-80, W)
        y0 = random.randint(0, H)
        length = random.randint(120, 360)
        angle = random.uniform(-0.55, -0.15)
        x1 = int(x0 + math.cos(angle) * length)
        y1 = int(y0 + math.sin(angle) * length)
        alpha = random.randint(12, 32)
        d.line([(x0, y0), (x1, y1)], fill=rgba(COL['gold_lo'], alpha), width=1)

    for _ in range(10):
        x0 = random.randint(0, W)
        y0 = random.randint(2, H - 3)
        x1 = x0 + random.randint(80, 180)
        y1 = y0 + random.randint(-3, 3)
        d.line([(x0, y0), (x1, y1)], fill=rgba(COL['gold_hi'], 18), width=1)


def draw_frame_borders(layer):
    d = ImageDraw.Draw(layer)
    d.line([(0, 0), (W, 0)], fill=rgba(COL['gold_lo'], 90), width=1)
    d.line([(0, 1), (W, 1)], fill=rgba(COL['gold_dim'], 40), width=1)
    d.line([(0, H - 1), (W, H - 1)], fill=rgba(COL['gold_lo'], 90), width=1)
    d.line([(0, H - 2), (W, H - 2)], fill=rgba(COL['gold_dim'], 35), width=1)


def draw_brand_block(base):
    """Logo + yazı sağ köşede."""
    if not LOGO.exists():
        return base

    title_f = load_font(18, bold=True)
    sub_f = load_font(8, bold=True)

    tmp = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(tmp)
    title = 'BUSHIDO'
    sub = 'WILDCATS'
    tw = int(d.textlength(title, font=title_f))
    sw = int(d.textlength(sub, font=sub_f))
    text_w = max(tw, sw)

    logo_size = H - 12
    block_w = logo_size + 8 + text_w + 16
    x0 = W - block_w - 10
    y0 = (H - logo_size) // 2

    # Logo halesi
    d.ellipse([x0 - 1, y0 - 1, x0 + logo_size + 1, y0 + logo_size + 1],
              outline=rgba(COL['gold_lo'], 60), width=1)

    logo = Image.open(LOGO).convert('RGBA').resize((logo_size, logo_size), Image.Resampling.LANCZOS)
    mask = Image.new('L', (logo_size, logo_size), 0)
    ImageDraw.Draw(mask).ellipse([1, 1, logo_size - 2, logo_size - 2], fill=255)
    logo.putalpha(mask)
    base = Image.alpha_composite(base.convert('RGBA'), tmp)
    base.paste(logo, (x0, y0), logo)

    tx = x0 + logo_size + 8
    layer = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    d.text((tx + 1, 7), title, font=title_f, fill=rgba(COL['gold_dim'], 50))
    d.text((tx, 6), title, font=title_f, fill=rgba(COL['gold_hi'], 255))
    d.text((tx, 24), sub, font=sub_f, fill=rgba(COL['gold'], 230))
    ly = 34
    d.line([(tx, ly), (tx + sw, ly)], fill=rgba(COL['gold_lo'], 100), width=1)

    return Image.alpha_composite(base.convert('RGBA'), layer)


def clamp_bright_pixels(img):
    px = img.load()
    for y in range(H):
        for x in range(W):
            r, g, b, a = px[x, y]
            if r + g + b > 700:
                px[x, y] = (*COL['toolbar'], a)


def main():
    img = base_gradient().convert('RGBA')

    fx = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    draw_diagonal_scratches(fx)
    draw_frame_borders(fx)
    img = Image.alpha_composite(img, fx)

    img = draw_brand_block(img)

    d = ImageDraw.Draw(img)
    for y in range(2):
        d.line([(0, y), (W, y)], fill=(*COL['frame'], 255))

    clamp_bright_pixels(img)
    img = img.convert('RGB')

    OUT.parent.mkdir(parents=True, exist_ok=True)
    img.save(OUT, 'PNG')
    print(f'frame.png yazıldı: {OUT} ({W}x{H})')


if __name__ == '__main__':
    main()
