"""Converte os PNGs gerados em art_src/ para WebP em app/assets/images/.

Uso (do root do repo):
    D:\\ComfyUI_windows_portable\\python_embeded\\python.exe tools/convert_art.py [artKey ...]
"""

from pathlib import Path
import sys

from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent.parent
SRC = ROOT / "art_src"
OUT = ROOT / "app" / "assets" / "images"

SCENES = {
    "bg_lobby", "prologo_1", "prologo_2", "prologo_3", "prologo_4", "noite",
    "amanhecer_vitima", "amanhecer_vazio", "discussao", "votacao", "acusacao",
    "vitoria_vila", "vitoria_detetive", "vitoria_assassino",
}
CARDS = {
    "role_detetive", "role_assassino", "role_padeiro", "role_pastor",
    "role_campones", "role_ferreiro", "role_curandeira", "role_taverneiro",
    "role_moleiro", "role_tecela", "role_lenhador", "role_pescador",
    "role_boticario", "role_lavadeira",
}
AVATARS = {f"avatar_{i:02d}" for i in range(1, 13)}


def target_size(key: str) -> tuple[int, int]:
    if key in SCENES:
        return (1080, 1920)
    if key in CARDS:
        return (768, 1024)
    if key in AVATARS:
        return (256, 256)
    raise SystemExit(f"artKey sem tamanho definido: {key}")


def main() -> None:
    OUT.mkdir(parents=True, exist_ok=True)
    requested = sys.argv[1:]
    keys = sorted(requested) if requested else sorted(SCENES | CARDS | AVATARS)
    done = 0
    for key in keys:
        src = SRC / f"{key}.png"
        if not src.exists():
            print(f"pulando {key} (sem PNG em art_src)")
            continue
        size = target_size(key)
        with Image.open(src) as img:
            img = img.convert("RGB")
            img = ImageOps.fit(img, size, method=Image.Resampling.LANCZOS, centering=(0.5, 0.5))
            dest = OUT / f"{key}.webp"
            img.save(dest, "WEBP", quality=85, method=6)
        print(f"{key}: {size[0]}x{size[1]} -> {dest.relative_to(ROOT)} ({dest.stat().st_size // 1024} KB)")
        done += 1
    print(f"{done} imagens convertidas.")


if __name__ == "__main__":
    main()
