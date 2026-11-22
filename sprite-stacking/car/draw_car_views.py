"""Draw a 4-view pixel art car sheet (TOP, SIDE, FRONT, BACK) for the sprite-stacking skill.

Native art: length 32, width 16, height 12 (+1px outline on every side).
TOP: front points DOWN. SIDE: front points LEFT.
"""

from pathlib import Path

import numpy as np
from PIL import Image

L, W, H = 32, 16, 12
SCALE = 8
GAP = 48

T = (0, 0, 0, 0)
OUTLINE = (24, 20, 32, 255)
RED_HI = (255, 120, 96, 255)
RED = (214, 52, 64, 255)
RED_LO = (140, 30, 72, 255)
STRIPE = (250, 244, 230, 255)
GLASS_HI = (170, 230, 255, 255)
GLASS = (84, 150, 220, 255)
TIRE = (92, 92, 110, 255)
RIM = (190, 196, 210, 255)
HEAD = (255, 230, 120, 255)
TAIL = (255, 70, 70, 255)
GRILLE = (110, 40, 70, 255)


def canvas(w, h):
    return np.zeros((h, w, 4), dtype=np.uint8)


def fill(img, x0, y0, x1, y1, color):
    """Fill inclusive rectangle."""
    img[y0 : y1 + 1, x0 : x1 + 1] = color


def top_view():
    # width W (x), length L (y); front at the bottom (y = L-1)
    img = canvas(W, L)
    fill(img, 1, 0, W - 2, L - 1, RED)
    fill(img, 0, 2, W - 1, L - 3, RED)
    fill(img, 0, 2, 0, L - 3, RED_LO)
    fill(img, W - 1, 2, W - 1, L - 3, RED_LO)
    # racing stripe (3px)
    fill(img, 6, 0, 9, L - 1, STRIPE)
    # cabin: rear window, roof, windshield (front = bottom)
    fill(img, 3, 9, 12, 10, GLASS)
    fill(img, 3, 11, 12, 18, RED_HI)
    fill(img, 6, 11, 9, 18, STRIPE)
    fill(img, 3, 19, 12, 21, GLASS)
    fill(img, 4, 19, 6, 19, GLASS_HI)
    # headlights at the front edge
    fill(img, 2, L - 1, 3, L - 1, HEAD)
    fill(img, W - 4, L - 1, W - 3, L - 1, HEAD)
    return img


def side_view():
    # length L (x, front at x=0), height H (y, roof at y=0)
    img = canvas(L, H)
    # lower body rows 4..9
    fill(img, 1, 4, L - 2, 9, RED)
    fill(img, 0, 5, L - 1, 8, RED)
    fill(img, 1, 4, L - 2, 4, RED_HI)
    fill(img, 1, 9, L - 2, 9, RED_LO)
    fill(img, 0, 6, L - 1, 6, STRIPE)
    # cabin rows 0..3 (windshield toward the front/left)
    fill(img, 11, 0, 21, 3, RED_HI)
    fill(img, 10, 1, 22, 3, RED_HI)
    fill(img, 11, 1, 15, 3, GLASS)
    fill(img, 17, 1, 21, 3, GLASS)
    fill(img, 12, 1, 13, 1, GLASS_HI)
    # wheels rows 8..11
    for x0 in (4, 22):
        fill(img, x0, 8, x0 + 5, 11, TIRE)
        fill(img, x0 + 2, 9, x0 + 3, 10, RIM)
    # head / tail light on the ends
    fill(img, 0, 5, 0, 5, HEAD)
    fill(img, L - 1, 5, L - 1, 5, TAIL)
    return img


def end_view(front: bool):
    # width W (x), height H (y)
    img = canvas(W, H)
    fill(img, 1, 4, W - 2, 9, RED)
    fill(img, 0, 5, W - 1, 8, RED)
    fill(img, 1, 4, W - 2, 4, RED_HI)
    fill(img, 1, 9, W - 2, 9, RED_LO)
    fill(img, 6, 4, 9, 9, STRIPE)
    # cabin
    fill(img, 3, 0, 12, 3, RED_HI)
    fill(img, 4, 1, 11, 3, GLASS)
    if front:
        fill(img, 5, 1, 6, 1, GLASS_HI)
    # wheels
    fill(img, 1, 8, 3, 11, TIRE)
    fill(img, W - 4, 8, W - 2, 11, TIRE)
    lamp = HEAD if front else TAIL
    fill(img, 1, 5, 3, 6, lamp)
    fill(img, W - 4, 5, W - 2, 6, lamp)
    fill(img, 6, 7, 9, 8, GRILLE if front else RED_LO)
    return img


def add_outline(img):
    """Pad by 1px and trace a dark outline around the alpha silhouette."""
    h, w = img.shape[:2]
    out = canvas(w + 2, h + 2)
    out[1:-1, 1:-1] = img
    alpha = out[..., 3] > 0
    grown = alpha.copy()
    for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
        grown |= np.roll(np.roll(alpha, dy, axis=0), dx, axis=1)
    out[grown & ~alpha] = OUTLINE
    return out


def main():
    views = [add_outline(v) for v in (top_view(), side_view(), end_view(True), end_view(False))]
    imgs = [
        Image.fromarray(v, "RGBA").resize((v.shape[1] * SCALE, v.shape[0] * SCALE), Image.NEAREST)
        for v in views
    ]
    width = sum(i.width for i in imgs) + GAP * (len(imgs) + 1)
    height = max(i.height for i in imgs) + GAP * 2
    sheet = Image.new("RGBA", (width, height), (255, 255, 255, 255))
    x = GAP
    for im in imgs:
        sheet.paste(im, (x, GAP), im)
        x += im.width + GAP
    out = Path(__file__).with_name("views.png")
    sheet.convert("RGB").save(out)
    print(f"saved {out} ({width}x{height}), SIDE native height incl. outline = {H + 2}")


if __name__ == "__main__":
    main()
