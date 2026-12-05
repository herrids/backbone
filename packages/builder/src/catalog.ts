export async function hydrateCatalog(doc: Document) {
  const regions = Array.from(doc.querySelectorAll<HTMLElement>("[data-shop]"));
  if (!regions.length) return;
  const origin = regions[0].dataset.shop;
  if (!origin) return;
  const status = (region: HTMLElement, message: string) => {
    const line = doc.createElement("p");
    line.setAttribute("role", "status");
    line.className = "web-product-state";
    line.textContent = message;
    region.prepend(line);
    return line;
  };
  const notices = regions.map(region => status(region, "Katalog wird geladen …"));
  try {
    const response = await fetch(new URL("/api/catalog", origin), {
      credentials: "omit", redirect: "error", signal: AbortSignal.timeout(7000),
    });
    if (!response.ok) throw new Error("Katalog nicht erreichbar");
    const result = await response.json();
    if (result.version !== 1 || !Array.isArray(result.products)) throw new Error("Ungültiger Katalog");
    const money = new Intl.NumberFormat("de-DE", { style: "currency", currency: "EUR" });
    for (const [index, region] of regions.entries()) {
      const grid = doc.createElement("div");
      grid.className = "web-grid";
      const feature = region.dataset.feature === "true";
      const wanted = region.dataset.product;
      const products = result.products.filter((item: any) =>
        item && !item.demo && typeof item.slug === "string" && /^[a-z\d][a-z\d-]{0,100}$/i.test(item.slug)
        && typeof item.name === "string" && Number.isSafeInteger(item.priceInCents) && item.priceInCents >= 0
        && (!feature || !wanted || wanted === item.slug)
      ).slice(0, feature ? 1 : 100);
      for (const item of products) {
        const card = doc.createElement("article");
        if (typeof item.image === "string" && item.image) {
          try {
            const imageUrl = new URL(item.image, origin);
            if (imageUrl.protocol === "https:") {
              const image = doc.createElement("img");
              image.src = imageUrl.href;
              image.alt = typeof item.alt === "string" ? item.alt : "";
              image.loading = "lazy";
              card.append(image);
            }
          } catch {
            // An invalid image URL must not hide an otherwise available product.
          }
        }
        const title = doc.createElement("h3");
        title.textContent = item.name;
        const price = doc.createElement("p");
        const interval = item.interval === "month" ? "Monat" : item.interval === "year" ? "Jahr" : "";
        const count = Number.isSafeInteger(item.intervalCount) && item.intervalCount > 1 ? item.intervalCount : 1;
        const cycle = count === 1 ? interval : `${count} ${interval === "Jahr" ? "Jahre" : "Monate"}`;
        price.textContent = `${item.priceFrom ? "ab " : ""}${money.format(item.priceInCents / 100)}${interval ? ` / ${cycle}` : ""}`;
        const url = new URL(item.kind === "MEMBERSHIP" ? "/mitglied-werden" : `/shop/${item.slug}`, origin);
        const link = doc.createElement("a");
        link.href = url.href;
        link.textContent = item.kind === "MEMBERSHIP" ? "Mitgliedschaft ansehen" : item.available ? "Produkt ansehen" : "Derzeit ausverkauft";
        card.append(title, price, link);
        grid.append(card);
      }
      if (products.length) notices[index].replaceWith(grid);
      else notices[index].textContent = "Derzeit sind hier keine Angebote veröffentlicht.";
    }
  } catch {
    for (const notice of notices) notice.textContent = "Der Katalog ist momentan nicht erreichbar.";
  }
}
