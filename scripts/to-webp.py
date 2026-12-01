# One-off helper (already run): converts big PNG/JPG in public/images and public/assets to WebP
# and rewrites the exact "/path/file.png" references in src/. Needs: pip install pillow
import os, re, glob, sys
from PIL import Image
SKIP = ("public/images/samsung-pic",)  # built from a variable name at runtime
files = [f for d in ("public/images", "public/assets") for f in glob.glob(d + "/**/*", recursive=True)
         if f.lower().endswith((".png", ".jpg", ".jpeg"))]
src_files = [f for f in glob.glob("src/**/*", recursive=True) if f.endswith((".js", ".jsx", ".json"))]
texts = {f: open(f, encoding="utf-8").read() for f in src_files}
done = saved = 0
for f in files:
    if f.startswith(SKIP) or os.path.getsize(f) < 40_000: continue
    web = "/" + f[len("public/"):]
    users = [p for p, t in texts.items() if web in t]
    if not users: continue
    out = os.path.splitext(f)[0] + ".webp"
    im = Image.open(f)
    im = im.convert("RGBA") if im.mode in ("RGBA", "LA", "P") else im.convert("RGB")
    im.save(out, "WEBP", quality=82, method=6)
    if os.path.getsize(out) > os.path.getsize(f) * 0.8:
        os.remove(out); continue
    new = os.path.splitext(web)[0] + ".webp"
    for p in users: texts[p] = texts[p].replace(web, new)
    saved += os.path.getsize(f) - os.path.getsize(out)
    os.remove(f); done += 1
for p, t in texts.items(): open(p, "w", encoding="utf-8").write(t)
print(f"converted {done} images, saved {saved/1024/1024:.1f} MB")
