"""Add drawings to the gallery.

Drop images in new-art/ named after the artist, for example "Ploomie.png".
For a second drawing by the same artist add a number: "Ploomie (2).png".
Each image is resized for the web, added to content/gallery.json, and the
original is removed from new-art/.
"""
import json
import re
from pathlib import Path

from PIL import Image, ImageOps

ROOT = Path(__file__).resolve().parent.parent
GALLERY = ROOT / "content" / "gallery.json"
OUT = ROOT / "assets" / "gallery"
NEW = ROOT / "new-art"
TYPES = {".png", ".jpg", ".jpeg", ".webp"}
Image.MAX_IMAGE_PIXELS = 200_000_000


def artist_from(filename):
    return re.sub(r"\s*\(\d+\)$", "", Path(filename).stem).strip()


def process(src, artist, link=""):
    """Write the web copies of one drawing and return its gallery entry."""
    image = ImageOps.exif_transpose(Image.open(src))
    has_alpha = "A" in image.getbands() or "transparency" in image.info
    image = image.convert("RGBA" if has_alpha else "RGB")

    slug = re.sub(r"[^a-z0-9]+", "-", artist.lower()).strip("-") or "art"
    number = 1
    while (OUT / f"{slug}-{number}.webp").exists():
        number += 1
    name = f"{slug}-{number}"

    full = image.copy()
    full.thumbnail((1800, 1800), Image.LANCZOS)
    full.save(OUT / f"{name}.webp", quality=84, method=4)
    small = full.copy()
    small.thumbnail((1100, 620), Image.LANCZOS)
    small.save(OUT / f"{name}-s.webp", quality=80, method=4)
    return {"artist": artist, "link": link, "file": name, "w": full.width, "h": full.height}


def save(works):
    rows = ",\n".join("  " + json.dumps(w, ensure_ascii=False) for w in works)
    GALLERY.write_text(f"[\n{rows}\n]\n", encoding="utf-8")


def main():
    works = json.loads(GALLERY.read_text(encoding="utf-8"))
    links = {w["artist"]: w["link"] for w in works}
    for src in sorted(NEW.iterdir()):
        if src.suffix.lower() not in TYPES:
            continue
        artist = artist_from(src.name)
        works.append(process(src, artist, links.get(artist, "")))
        src.unlink()
        print("added", src.name, "by", artist)
    save(works)


if __name__ == "__main__":
    main()
