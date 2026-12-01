// Builds src/data/static/*.json from a backend snapshot (MongoDB export).
// Usage: node scripts/build-static-data.mjs [path/to/snapshot.json]
// Default snapshot: backend/backup-before-reset.json
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const src = path.resolve(root, process.argv[2] || "backend/backup-before-reset.json");
const out = path.join(root, "src/data/static");
fs.mkdirSync(out, { recursive: true });

const db = JSON.parse(fs.readFileSync(src, "utf8"));
const strip = (o) => {
  if (Array.isArray(o)) return o.map(strip);
  if (o && typeof o === "object") {
    const r = {};
    for (const [k, v] of Object.entries(o)) if (k !== "__v") r[k] = strip(v);
    return r;
  }
  return o;
};
const write = (name, data) => {
  fs.writeFileSync(path.join(out, name), JSON.stringify(data));
  console.log(name.padEnd(16), Array.isArray(data) ? data.length + " items" : "object", (fs.statSync(path.join(out, name)).size / 1024).toFixed(1) + " KB");
};

// Known broken image paths in the old database -> real files in /public
const PATH_FIXES = { "/assets/galexy-series-s/galaxy-s26.png": "/assets/galexy-series-s/galaxy-s-26.png" };
const fixPaths = (o) => {
  if (typeof o === "string") return PATH_FIXES[o] || o;
  if (Array.isArray(o)) return o.map(fixPaths);
  if (o && typeof o === "object") return Object.fromEntries(Object.entries(o).map(([k, v]) => [k, fixPaths(v)]));
  return o;
};

const products = fixPaths(strip(db.products || []));
const byId = Object.fromEntries(products.map((p) => [p._id, p]));
write("products.json", products);

const slides = strip((db.slides || []).filter((s) => s.active !== false))
  .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
  .map((s) => {
    const p = s.productId && byId[s.productId];
    return { ...s, productId: p ? { _id: p._id, name: p.name, slug: p.slug, price: p.price, thumbnail: p.thumbnail } : s.productId };
  });
write("slides.json", slides);

// Article images that were never uploaded: fall back to the article's own cover so nothing 404s.
const fileExists = (p) => fs.existsSync(path.join(root, "public", p.replace(/^\//, "")));
const healImages = (a) => {
  const walk = (o) => {
    if (typeof o === "string") return /^\/?(images|assets|uploads)\/.+\.(png|jpe?g|webp|svg)$/i.test(o) && !fileExists(o) && a.cover && fileExists(a.cover) ? a.cover : o;
    if (Array.isArray(o)) return o.map(walk);
    if (o && typeof o === "object") return Object.fromEntries(Object.entries(o).map(([k, v]) => [k, walk(v)]));
    return o;
  };
  return walk(a);
};
const articles = fixPaths(strip(db.articles || [])).map(healImages).sort((a, b) => String(b.publishDate || "").localeCompare(String(a.publishDate || "")));
write("articles.json", articles);

write("comments.json", strip((db.comments || []).filter((c) => c.isApproved !== false)));
write("about.json", strip((db.siteabouts || [])[0] || {}));
write("footer.json", {
  email: "fatimarostami963369@gmail.com",
  phone: "+98 917 789 2994",
  location: "Shiraz, Iran",
  locationFa: "شیراز، ایران",
  brandName: "Apple Store",
  tagline: "Premium Tech Experience",
  taglineFa: "تجربه فناوری پریمیوم",
  description: "A premium destination for Apple and Samsung products.",
  descriptionFa: "مرجع تخصصی محصولات اپل و سامسونگ با طراحی مدرن.",
  socialLinks: {
    linkedin: "https://www.linkedin.com/in/fatemeh-rostami963/",
    instagram: "https://www.instagram.com/fateme.rosttamii",
    telegram: "https://t.me/fitness_mindset",
    whatsapp: "https://wa.me/989177892994",
  },
  copyrightText: "All rights reserved.",
  copyrightTextFa: "تمامی حقوق محفوظ است.",
  designerName: "Fatemeh Rostami",
  designerNameFa: "فاطمه رستمی",
});
