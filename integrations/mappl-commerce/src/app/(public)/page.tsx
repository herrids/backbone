import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowUpRight, Flower2, MoveUpRight } from "lucide-react";
import { AppleMark } from "@/components/brand/wordmark";
import { CatalogGrid } from "@/components/storefront/catalog-grid";
import {
  MembershipBanner,
  SectionTitle,
} from "@/components/storefront/sections";
import { getPage, getProducts } from "@/lib/server/data";
export default async function Home() {
  const [content, membership, products] = await Promise.all([
    getPage("home"),
    getPage("membership"),
    getProducts(),
  ]);
  const selected = products
    .filter((p) => p.kind !== "MEMBERSHIP" && p.featured)
    .slice(0, 3);
  return (
    <>
      <section className="club-hero club-container">
        <div className="club-hero-copy">
          <p className="eyebrow">
            <span className="brand-dot" />
            {content.eyebrow}
          </p>
          <h1>
            {content.title}
            <br />
            <em>{content.accent}</em>
            <span className="club-hero-star" aria-hidden="true">
              ✳
            </span>
          </h1>
          <p className="club-intro">{content.intro}</p>
          <div className="club-actions">
            <Link href="/shop" className="primary-link">
              Shop entdecken <ArrowUpRight size={18} />
            </Link>
            <Link href="/mitglied-werden" className="text-link">
              Zum Cider Social Club <ArrowUpRight size={16} />
            </Link>
          </div>
          <div className="club-hero-footnote">
            <span className="hero-line" />
            <span>Von der Wiese bis ins Glas.</span>
            <AppleMark />
          </div>
        </div>
        <div className="club-hero-visual">
          <Image
            src={content.image}
            alt={
              content.imageAlt ||
              "Apfelbaum auf einer Streuobstwiese · Symbolbild"
            }
            fill
            sizes="(max-width: 760px) 100vw, 48vw"
            preload
            className="club-hero-photo"
          />
          <div className="club-photo-caption">
            <span>
              Die besten Dinge
              <br />
              wachsen gemeinsam.
            </span>
            <ArrowDown size={20} strokeWidth={1.2} />
          </div>
          <div className="club-orchard-stamp">
            <Flower2 size={27} strokeWidth={1.1} />
            <span>
              Aus Bad Camberg.
              <br />
              Mit Freunden gemacht.
            </span>
          </div>
        </div>
      </section>
      <div className="club-ticker" aria-label="Unsere Werte">
        <span>Apfelwein aus dem Taunus</span>
        <AppleMark />
        <span>Streuobstwiesen erhalten</span>
        <AppleMark />
        <span>Gemeinsam keltern</span>
        <AppleMark />
        <span>In Bad Camberg daheim</span>
        <AppleMark />
      </div>
      <section className="club-about club-container">
        <div>
          <p className="eyebrow">
            <span className="brand-dot" />
            Mappl Streuobst e.V.
          </p>
          <h2>{content.sectionTitle}</h2>
          <Link href="/ueber-uns" className="text-link">
            Lerne uns kennen <ArrowUpRight size={17} />
          </Link>
        </div>
        <div>
          <p className="club-about-lead">{content.body}</p>
          <div className="club-values">
            {content.values.map((v, i) => (
              <div key={v.title}>
                <span className="eyebrow">0{i + 1}</span>
                <h3>{v.title}</h3>
                <p>{v.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="club-container club-products-section">
        <SectionTitle
          eyebrow="Mapplwein auch im Alltag"
          title="Ein Stück Wiese für dich."
        >
          <Link href="/shop" className="text-link">
            Zum ganzen Shop <ArrowUpRight size={17} />
          </Link>
        </SectionTitle>
        {selected.length ? (
          <CatalogGrid products={selected} />
        ) : (
          <div className="club-empty">
            <AppleMark />
            <p>Unsere ersten Produkte sind in Vorbereitung.</p>
            <Link href="/shop" className="text-link">
              Shop ansehen <MoveUpRight size={16} />
            </Link>
          </div>
        )}
        <p className="club-collection-note">
          Für alle, die Mapplwein und die Streuobstwiesen im Taunus begleiten
          möchten.
        </p>
      </section>
      <div className="club-container">
        <MembershipBanner content={membership} />
      </div>
      <section className="club-signoff club-container">
        <span className="eyebrow">Mapplwein · Handverlesen im Taunus</span>
        <p>
          Auf die Äpfel.
          <br />
          <em>Und auf die Wiese.</em>
        </p>
        <AppleMark />
      </section>
    </>
  );
}
