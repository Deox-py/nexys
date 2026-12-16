#!/usr/bin/env python3
"""Genera los iconos de NExys (PNG + ICO) sin dependencias externas de diseno.

Requiere Pillow:  pip install pillow
Uso:              python3 tools/generate_icons.py

Diseno: fondo oscuro redondeado, letra N en violeta/azul/turquesa
(paleta de NExys, sin neon ni degradados excesivos).
"""
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

OUT = Path(__file__).resolve().parent.parent / "src-tauri" / "icons"
OUT.mkdir(parents=True, exist_ok=True)

BG = (16, 18, 28, 255)        # fondo oscuro
VIOLET = (139, 92, 246, 255)  # acento violeta
BLUE = (59, 130, 246, 255)    # acento azul
TEAL = (45, 212, 191, 255)    # acento turquesa


def draw_icon(size: int) -> Image.Image:
    img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    r = int(size * 0.20)
    d.rounded_rectangle([0, 0, size - 1, size - 1], radius=r, fill=BG)

    # Letra N construida con trazos gruesos (sin depender de fuentes del sistema)
    m = size * 0.26          # margen
    w = max(2, int(size * 0.11))  # grosor del trazo
    x0, x1 = m, size - m
    y0, y1 = m, size - m
    d.line([(x0, y1), (x0, y0)], fill=VIOLET, width=w)          # vertical izquierda
    d.line([(x0, y0), (x1, y1)], fill=BLUE, width=w)            # diagonal
    d.line([(x1, y1), (x1, y0)], fill=TEAL, width=w)            # vertical derecha
    # Puntos en los extremos, como nodos de red
    pr = max(2, int(size * 0.045))
    for (cx, cy, color) in [(x0, y0, VIOLET), (x1, y1, BLUE), (x1, y0, TEAL)]:
        d.ellipse([cx - pr, cy - pr, cx + pr, cy + pr], fill=color)
    return img


def main() -> None:
    master = draw_icon(1024)
    targets = {
        "32x32.png": 32,
        "128x128.png": 128,
        "128x128@2x.png": 256,
        "icon.png": 512,
    }
    for name, size in targets.items():
        master.resize((size, size), Image.LANCZOS).save(OUT / name)
        print("ok", name)
    # ICO multi-resolucion para Windows
    master.save(
        OUT / "icon.ico",
        format="ICO",
        sizes=[(16, 16), (32, 32), (48, 48), (64, 64), (128, 128), (256, 256)],
    )
    print("ok icon.ico")


if __name__ == "__main__":
    main()
