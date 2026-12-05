import { SiteHeader } from "@/components/storefront/site-header";
import { SiteFooter } from "@/components/storefront/site-footer";
import { CartProvider } from "@/components/storefront/cart-provider";
import { getProducts, getSettings } from "@/lib/server/data";
export default async function PublicLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [products, settings] = await Promise.all([
    getProducts(),
    getSettings(),
  ]);
  return (
    <CartProvider products={products}>
      <a href="#club-main" className="skip-link">
        Zum Inhalt springen
      </a>
      <SiteHeader />
      <main id="club-main" className="club-main">
        {children}
      </main>
      <SiteFooter settings={settings} />
    </CartProvider>
  );
}
