"""Build public/Xiaolai-subset.woff from the full Xiaolai-Regular.ttf (~22 MB).

Keeps only the characters the game actually shows, so the phone download stays small.
Digits are left out on purpose: they render with ShanghaiModeng.woff instead.
Re-run after adding new Chinese text to public/*.html or public/*.js:

    python scripts/subset-xiaolai.py path/to/Xiaolai-Regular.ttf
"""
import pathlib
import string
import sys

from fontTools import subset

ROOT = pathlib.Path(__file__).resolve().parent.parent
PUBLIC = ROOT / "public"
OUT = PUBLIC / "Xiaolai-subset.woff"


def collect_text():
    chars = set(string.ascii_letters + string.punctuation + " ")
    for path in list(PUBLIC.glob("*.html")) + list(PUBLIC.glob("*.js")):
        text = path.read_text(encoding="utf-8", errors="ignore")
        chars.update(c for c in text if ord(c) > 0x7F)
    chars.difference_update(string.digits)
    return "".join(sorted(chars))


def main():
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    text = collect_text()
    options = subset.Options()
    options.flavor = "woff"
    options.layout_features = ["*"]
    options.name_IDs = ["*"]
    options.notdef_outline = True
    font = subset.load_font(sys.argv[1], options)
    subsetter = subset.Subsetter(options)
    subsetter.populate(text=text)
    subsetter.subset(font)
    subset.save_font(font, str(OUT), options)
    print(f"{OUT.relative_to(ROOT)}: {len(text)} chars, {OUT.stat().st_size / 1024:.1f} KB")


if __name__ == "__main__":
    main()
