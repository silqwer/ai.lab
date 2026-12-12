#!/usr/bin/env python3
"""제미나이 앱에서 받은 그림(gemini/raw/*.webp)을 스킬의 layers/L1..L4.png 로 정리한다.

1) 오른쪽 아래 반짝이 워터마크를 지운다.
   작업등 그림(오른쪽 아래가 빈 자홍색)에서 G 가 올라간 곳으로 반짝이 모양을 뽑고,
   모든 그림에서 그 자리를 주변 색으로 메운다(cv2.inpaint).
   지난번처럼 투명도를 되돌리는 방식은 작업대 그림에서 반짝이가 더 진하게 찍혀 있어 남았다.
2) L2..L4 는 자홍색을 알파로 바꾸고, 가장자리 2px 을 깎아 분홍 테두리를 버리고, 남은 자홍빛을 뺀다.
   (nano-banana-parallax/tools/key-gemini.mjs 와 같은 방식)

사용: python key_layers.py <task_dir>
"""

from __future__ import annotations

import sys
from pathlib import Path

import cv2
import numpy as np
from PIL import Image

HERE = Path(__file__).resolve().parent
RAW = HERE.parent / "gemini" / "raw"
NAMES = ["L1-background", "L2-engine", "L3-lamp", "L4-workbench"]

# 워터마크 상자 (2000x1125 기준, 중심 약 1911,1036)
X0, Y0, X1, Y1 = 1880, 1005, 1945, 1070
OPAQUE_BELOW, CLEAR_ABOVE, ERODE = 20, 225, 2


def load(name: str) -> np.ndarray:
    return np.asarray(Image.open(RAW / f"{name}.webp").convert("RGB")).astype(np.float32)


def watermark_mask() -> np.ndarray:
    g = load("L3-lamp")[..., 1]
    mask = np.zeros(g.shape, np.uint8)
    mask[Y0:Y1, X0:X1] = (g[Y0:Y1, X0:X1] >= 6).astype(np.uint8) * 255
    return cv2.dilate(mask, np.ones((7, 7), np.uint8))


def un_watermark(img: np.ndarray, mask: np.ndarray) -> None:
    u8 = img.round().clip(0, 255).astype(np.uint8)
    img[:] = cv2.inpaint(u8, mask, 6, cv2.INPAINT_TELEA).astype(np.float32)


def key_magenta(img: np.ndarray) -> np.ndarray:
    r, g, b = img[..., 0], img[..., 1], img[..., 2]
    m = np.minimum(r, b) - g
    alpha = np.clip((CLEAR_ABOVE - m) / (CLEAR_ABOVE - OPAQUE_BELOW), 0.0, 1.0)
    alpha = cv2.erode(alpha, np.ones((2 * ERODE + 1, 2 * ERODE + 1), np.uint8))
    spill = np.clip(m, 0, None)
    rgb = img.copy()
    rgb[..., 0] -= spill
    rgb[..., 2] -= spill
    return np.dstack([np.clip(rgb, 0, 255), alpha * 255.0])


def main() -> None:
    out = Path(sys.argv[1]).resolve() / "layers"
    out.mkdir(parents=True, exist_ok=True)
    mask = watermark_mask()
    for i, name in enumerate(NAMES):
        img = load(name)
        un_watermark(img, mask)
        if i == 0:
            Image.fromarray(img.round().astype(np.uint8), "RGB").save(out / f"L{i + 1}.png")
        else:
            Image.fromarray(key_magenta(img).round().astype(np.uint8), "RGBA").save(out / f"L{i + 1}.png")
        print(f"L{i + 1}.png <- {name}.webp")


if __name__ == "__main__":
    main()
