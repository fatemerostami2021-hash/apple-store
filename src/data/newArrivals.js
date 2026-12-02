// New-arrivals slider on the Store (home) page.
// To change what is shown: edit this list. "slug" must exist in src/data/static/products.json.
// "related" are slugs of products shown next to it ("Related products").
export const NEW_ARRIVALS = [
  {
    slug: "iphone-18-pro-max",
    related: ["iphone-17-pro-max", "iphone-17-pro", "iphone-17"],
    tagline: { en: "Just arrived", fa: "تازه رسیده" },
    points: {
      en: ["Next-generation chip", "Brighter ProMotion display", "Pro camera system"],
      fa: ["تراشه نسل بعد", "نمایشگر روشن‌تر ProMotion", "دوربین حرفه‌ای"],
    },
  },
  {
    slug: "galaxy-s26-ultra",
    related: ["galaxy-s26", "galaxy-s25-ultra", "galaxy-s24-ultra"],
    tagline: { en: "Just arrived", fa: "تازه رسیده" },
    points: {
      en: ["Galaxy AI built in", "200MP camera", "S Pen included"],
      fa: ["هوش مصنوعی Galaxy AI", "دوربین ۲۰۰ مگاپیکسلی", "قلم S Pen همراه"],
    },
  },
];
