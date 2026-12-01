// Shared, cached loader for the site's content (products + articles). Used by search and the chat assistant.
let promise = null;
export function loadSiteData() {
  promise ??= Promise.all([
    fetch("/api/products?limit=500").then((r) => r.json()),
    fetch("/api/articles").then((r) => r.json()),
  ])
    .then(([p, a]) => ({ products: p.products || (Array.isArray(p) ? p : []), articles: Array.isArray(a) ? a : [] }))
    .catch(() => {
      promise = null;
      return { products: [], articles: [] };
    });
  return promise;
}
