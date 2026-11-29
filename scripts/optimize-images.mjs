// Re-compresses large PNG/JPG images IN PLACE (same file names, so no code changes).
// Usage: npm run images:optimize     (requires: npm i -D sharp)
import fs from "node:fs";
import path from "node:path";
import sharp from "sharp";

const ROOTS = ["public/images", "public/assets", "public/uploads", "src/assets"];
const MAX_W = 1600;      // wide enough for the largest hero on a 1440px screen @1x/1.1x
const MIN_BYTES = 60 * 1024;

const walk = (d) => fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => {
  const p = path.join(d, e.name);
  return e.isDirectory() ? walk(p) : [p];
});

let before = 0, after = 0, n = 0;
for (const root of ROOTS.filter(fs.existsSync)) {
  for (const f of walk(root)) {
    const ext = path.extname(f).toLowerCase();
    if (![".png", ".jpg", ".jpeg"].includes(ext)) continue;
    const size = fs.statSync(f).size;
    if (size < MIN_BYTES) continue;
    const img = sharp(f, { failOn: "none" });
    const meta = await img.metadata();
    let pipe = img.rotate();
    if (meta.width > MAX_W) pipe = pipe.resize({ width: MAX_W });
    const buf = ext === ".png"
      ? await pipe.png({ compressionLevel: 9, effort: 8, palette: true, quality: 92, colours: 256, dither: 0.6 }).toBuffer()
      : await pipe.jpeg({ quality: 82, mozjpeg: true }).toBuffer();
    before += size;
    if (buf.length < size * 0.95) {           // only keep real wins
      fs.writeFileSync(f, buf);
      after += buf.length; n++;
    } else after += size;
  }
}
console.log(`optimized ${n} files: ${(before / 1048576).toFixed(1)} MB -> ${(after / 1048576).toFixed(1)} MB`);
