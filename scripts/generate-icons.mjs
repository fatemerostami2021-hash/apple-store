// Generates favicon / PWA icons / social preview from one Apple-glyph SVG.
// Usage: node scripts/generate-icons.mjs   (needs devDependency: sharp)
import fs from "node:fs";
import sharp from "sharp";

const GLYPH =
  "M318.7 268.7c-.2-36.7 16.4-64.4 50-84.8-18.8-26.9-47.2-41.7-84.7-44.6-35.5-2.8-74.3 20.7-88.5 20.7-15 0-49.4-19.7-76.4-19.7C63.3 141.2 4 184.8 4 273.5q0 39.3 14.4 81.2c12.8 36.7 59 126.7 107.2 125.2 25.2-.6 43-17.9 75.8-17.9 31.8 0 48.3 17.9 76.4 17.9 48.6-.7 90.4-82.5 102.6-119.3-65.2-30.7-61.7-90-61.7-91.9zm-56.6-164.2c27.3-32.4 24.8-61.9 24-72.5-24.1 1.4-52 16.4-67.9 34.9-17.5 19.8-27.8 44.3-25.6 71.9 26.1 2 49.9-11.4 69.5-34.3z";
const GOLD = "#d4af37";
const BG = "#0b0b0b";

// glyph centred in a 512 box; `scale` controls its size (smaller = more safe padding for maskable icons)
const icon = (size, scale, radius) => `<svg xmlns="http://www.w3.org/2000/svg" width="${size}" height="${size}" viewBox="0 0 512 512">
<rect width="512" height="512" rx="${radius}" fill="${BG}"/>
<g transform="translate(256 256) scale(${scale}) translate(-192 -256)"><path d="${GLYPH}" fill="${GOLD}"/></g></svg>`;

const out = "public";
fs.writeFileSync(`${out}/favicon.svg`, icon(512, 0.62, 112));
const png = (name, size, scale, radius) => sharp(Buffer.from(icon(512, scale, radius))).resize(size, size).png({ compressionLevel: 9 }).toFile(`${out}/${name}`);
await png("favicon-32.png", 32, 0.7, 96);
await png("favicon-48.png", 48, 0.7, 96);
await png("apple-touch-icon.png", 180, 0.62, 0);   // iOS rounds the corners itself
await png("icon-192.png", 192, 0.62, 112);
await png("icon-512.png", 512, 0.62, 112);
await png("icon-maskable-512.png", 512, 0.46, 0);  // full-bleed with safe zone

const og = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#1a1405"/><stop offset="1" stop-color="#050505"/></linearGradient></defs>
<rect width="1200" height="630" fill="url(#g)"/>
<g transform="translate(330 315) scale(0.62) translate(-192 -256)"><path d="${GLYPH}" fill="${GOLD}"/></g>
<text x="560" y="300" font-family="Arial, Helvetica, sans-serif" font-size="84" font-weight="700" fill="#ffffff">Apple Store</text>
<text x="562" y="372" font-family="Arial, Helvetica, sans-serif" font-size="34" fill="${GOLD}">Apple &amp; Samsung products</text>
</svg>`;
await sharp(Buffer.from(og)).png({ compressionLevel: 9 }).toFile(`${out}/og-image.png`);
console.log("icons generated");
