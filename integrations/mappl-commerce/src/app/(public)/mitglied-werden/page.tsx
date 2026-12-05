import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowUpRight, Check, Heart, Sprout } from "lucide-react";
import { AppleMark } from "@/components/brand/wordmark";
import { Price } from "@/components/shop/price";
import {
  Accordion,
  AccordionItem,
  AccordionTrigger,
  AccordionContent,
} from "@/components/ui/accordion";
import { getPage, getProducts, getSettings } from "@/lib/server/data";
export const metadata: Metadata = {
  title: "Cider Social Club · Fördermitglied werden",
  description:
    "Werde Teil des Cider Social Club und unterstütze Mappl Streuobst e.V. aus Bad Camberg bei der Pflege der Streuobstwiesen im Taunus.",
};
export default async function MembershipPage() {
  const [p, products, settings] = await Promise.all([
    getPage("membership"),
    getProducts(),
    getSettings(),
  ]);
  const m = products.find((p) => p.kind === "MEMBERSHIP");
  const ready =
    !!m && m.price > 0 && !!m.membershipTerms && settings.shopEnabled;
  const benefits = m?.benefits.length ? m.benefits : p.benefits;
  return (
    <div className="club-container club-page">
      <section className="club-member-hero">
        <div>
          <p className="eyebrow">
            <span className="brand-dot" />
            {p.eyebrow}
          </p>
          <h1>
            {p.title}
            <br />
            <em>{p.accent}</em>
          </h1>
          <p className="club-intro">{p.intro}</p>
          <a href="#mitgliedschaft" className="primary-link">
            Fördermitgliedschaft entdecken <ArrowDown size={16} />
          </a>
        </div>
        <div className="club-member-art" aria-hidden="true">
          <Image
            src={p.image}
            alt=""
            fill
            sizes="(max-width: 760px) 80vw, 40vw"
            className="member-art-photo"
          />
          <AppleMark />
          <span>
            Cider.
            <br />
            Culture.
            <br />
            <em>Community.</em>
          </span>
          <Sprout size={40} />
        </div>
      </section>
      <section className="club-editorial-copy">
        <h2>{p.sectionTitle}</h2>
        <p>{p.body}</p>
      </section>
      <section id="mitgliedschaft" className="club-member-offer">
        <div>
          <p className="eyebrow">
            <Heart size={15} />
            Für die Streuobstwiesen im Taunus
          </p>
          <h2>
            Dein Platz
            <br />
            <em>im Club.</em>
          </h2>
          {benefits.length > 0 ? (
            <ul>
              {benefits.map((b) => (
                <li key={b}>
                  <Check size={17} />
                  {b}
                </li>
              ))}
            </ul>
          ) : (
            <p>
              Was dein Beitrag unterstützt und welche Vorteile dazugehören,
              veröffentlichen wir mit den gültigen Bedingungen.
            </p>
          )}
          <p>
            Deine Fördermitgliedschaft gehört zum Cider Social Club. Über die
            Aufnahme entscheidet Mappl Streuobst e.V. nach den geltenden
            Bedingungen.
          </p>
        </div>
        <div className="club-member-price">
          <p className="eyebrow">
            {m?.name || "Cider Social Club · Fördermitgliedschaft"}
          </p>
          {m && m.price > 0 ? (
            <Price
              amount={m.price}
              suffix={
                m.recurring
                  ? `${m.intervalCount} ${m.interval === "year" ? "Jahr(e)" : "Monat(e)"}`
                  : undefined
              }
            />
          ) : (
            <h3>Beitrag folgt.</h3>
          )}
          <p>
            {m?.taxLabel || "Die beitragsbezogenen Angaben werden ergänzt."}
          </p>
          <dl>
            <dt>Laufzeit</dt>
            <dd>
              {m?.termMonths
                ? `${m.termMonths} Monate`
                : "Wird noch festgelegt"}
            </dd>
            <dt>Verlängerung</dt>
            <dd>{m?.renewalInfo || "Wird noch festgelegt"}</dd>
            <dt>Beendigung</dt>
            <dd>{m?.cancellationInfo || "Wird noch festgelegt"}</dd>
            <dt>Aufnahme</dt>
            <dd>
              {m?.admissionPolicy === "automatic"
                ? "Gemäß den bestätigten Aufnahmebedingungen"
                : "Der Antrag wird separat vom Verein geprüft."}
            </dd>
          </dl>
          {m?.membershipTerms && (
            <details>
              <summary>Mitgliedschaftsbedingungen lesen</summary>
              <p className="whitespace-pre-line">{m.membershipTerms}</p>
            </details>
          )}
          {ready ? (
            <Link
              href={`/checkout?mitgliedschaft=${m.id}`}
              className="primary-link"
            >
              Jetzt Fördermitglied werden <ArrowUpRight size={17} />
            </Link>
          ) : (
            <div className="club-notice">
              Die Online-Anmeldung zum Cider Social Club wird vorbereitet.
              Sobald Beitrag und Bedingungen veröffentlicht sind, kannst du hier
              deine Fördermitgliedschaft bei Mappl Streuobst e.V. beantragen.
            </div>
          )}
          <Link className="text-link" href="/rechtliches/mitgliedschaft">
            Mitgliedschaftsbedingungen <ArrowUpRight size={14} />
          </Link>
        </div>
      </section>
      {p.faq.length > 0 && (
        <section className="club-faq">
          <div>
            <p className="eyebrow">Gut zu wissen</p>
            <h2>
              Fragen?
              <br />
              <em>Gern.</em>
            </h2>
          </div>
          <Accordion>
            {p.faq.map((f, i) => (
              <AccordionItem key={i}>
                <AccordionTrigger>{f.question}</AccordionTrigger>
                <AccordionContent>{f.answer}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </section>
      )}
    </div>
  );
}
