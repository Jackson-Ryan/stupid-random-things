#!/usr/bin/env python3
"""
Center-crops and optimizes all generated artwork into lean WebP files
for Cloudflare Workers under out_dir/images/.
"""
import argparse
import os
from pathlib import Path
from PIL import Image, ImageOps

SPEC = {
    # Heroes & Textures
    "hero-great-hall": (1920, 1080, 82, ""),
    "hero-castle-moonlight": (1920, 1080, 82, ""),
    "vellum-parchment": (1600, 1200, 80, ""),
    "velvet-ollivanders": (1600, 1000, 80, ""),
    # 7 Castle Wings (16:10)
    "wing-marauders-map": (960, 600, 83, ""),
    "wing-wands": (960, 600, 83, ""),
    "wing-codex": (960, 600, 83, ""),
    "wing-arcane-lab": (960, 600, 83, ""),
    "wing-sorting": (960, 600, 83, ""),
    "wing-prophet": (960, 600, 83, ""),
    "wing-duelling": (960, 600, 83, ""),
    # 4 House Crests (1:1)
    "crest-gryffindor": (512, 512, 86, ""),
    "crest-slytherin": (512, 512, 86, ""),
    "crest-ravenclaw": (512, 512, 86, ""),
    "crest-hufflepuff": (512, 512, 86, ""),
    # 8 Character Oil Portraits (3:4)
    "portrait-harry": (540, 720, 84, "codex"),
    "portrait-hermione": (540, 720, 84, "codex"),
    "portrait-ron": (540, 720, 84, "codex"),
    "portrait-dumbledore": (540, 720, 84, "codex"),
    "portrait-snape": (540, 720, 84, "codex"),
    "portrait-voldemort": (540, 720, 84, "codex"),
    "portrait-luna": (540, 720, 84, "codex"),
    "portrait-heroes": (540, 720, 84, "codex"),
    # 12 Codex Plates (16:10)
    "spell-patronus": (720, 450, 83, "codex"),
    "spell-duel": (720, 450, 83, "codex"),
    "beast-phoenix": (720, 450, 83, "codex"),
    "beast-dragon": (720, 450, 83, "codex"),
    "beast-forest": (720, 450, 83, "codex"),
    "potion-felix": (720, 450, 83, "codex"),
    "potion-cauldron": (720, 450, 83, "codex"),
    "loc-castle": (720, 450, 83, "codex"),
    "loc-diagon": (720, 450, 83, "codex"),
    "loc-dark": (720, 450, 83, "codex"),
    "art-hallows": (720, 450, 83, "codex"),
    "art-horcruxes": (720, 450, 83, "codex"),
    # 6 Daily Prophet Vintage Sepia Photos (16:10)
    "prophet-sirius": (800, 500, 82, "prophet"),
    "prophet-firebolt": (800, 500, 82, "prophet"),
    "prophet-express": (800, 500, 82, "prophet"),
    "prophet-darkmark": (800, 500, 82, "prophet"),
    "prophet-dementors": (800, 500, 82, "prophet"),
    "prophet-victory": (800, 500, 82, "prophet"),
}


def main():
    p = argparse.ArgumentParser()
    p.add_argument("--in-dir", required=True)
    p.add_argument("--out-dir", required=True)
    args = p.parse_args()

    in_dir = Path(args.in_dir)
    out_dir = Path(args.out_dir)
    out_dir.mkdir(parents=True, exist_ok=True)

    found = {}
    for fp in sorted(in_dir.rglob("*")):
        if fp.is_file() and fp.suffix.lower() in (".png", ".jpg", ".jpeg", ".webp"):
            found[fp.stem] = fp

    missing = []
    total_bytes = 0
    for key, (tw, th, q, sub) in SPEC.items():
        if key not in found:
            missing.append(key)
            continue
        target_dir = out_dir / sub if sub else out_dir
        target_dir.mkdir(parents=True, exist_ok=True)
        out_path = target_dir / f"{key}.webp"
        with Image.open(found[key]) as img:
            img = ImageOps.exif_transpose(img).convert("RGB")
            cropped = ImageOps.fit(img, (tw, th), method=Image.Resampling.LANCZOS, centering=(0.5, 0.35 if key.startswith("portrait-") else 0.5))
            # If exceeding 165 KiB for non-hero, step quality down slightly
            cur_q = q
            cropped.save(out_path, "WEBP", quality=cur_q, method=6)
            limit = 220 * 1024 if key.startswith("hero-") or key == "vellum-parchment" else 160 * 1024
            while out_path.stat().st_size > limit and cur_q > 58:
                cur_q -= 6
                cropped.save(out_path, "WEBP", quality=cur_q, method=6)
        sz = out_path.stat().st_size
        total_bytes += sz
        print(f"OK {out_path.relative_to(out_dir)}: {tw}x{th} q={cur_q} {sz/1024:.1f} KiB")

    print(f"Total optimized: {len(SPEC) - len(missing)}/{len(SPEC)} files, {total_bytes/1024/1024:.2f} MiB")
    if missing:
        print("MISSING:", missing)


if __name__ == "__main__":
    main()
