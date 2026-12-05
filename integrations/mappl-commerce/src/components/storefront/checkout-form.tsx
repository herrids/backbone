"use client";
import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowUpRight, LockKeyhole } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Price } from "@/components/shop/price";
import { useCart } from "./cart-provider";
import type {
  CatalogProduct,
  ShopSettings,
  Address,
} from "@/lib/commerce/types";
function AddressFields({ prefix, title }: { prefix: string; title: string }) {
  return (
    <fieldset className="checkout-fieldset">
      <legend>{title}</legend>
      <div className="form-field">
        <Label htmlFor={`${prefix}-name`}>Vor- und Nachname</Label>
        <Input
          id={`${prefix}-name`}
          name={`${prefix}-name`}
          autoComplete={`${prefix === "billing" ? "billing" : "shipping"} name`}
          required
          maxLength={120}
        />
      </div>
      <div className="form-field">
        <Label htmlFor={`${prefix}-street`}>Straße und Hausnummer</Label>
        <Input
          id={`${prefix}-street`}
          name={`${prefix}-street`}
          autoComplete={`${prefix === "billing" ? "billing" : "shipping"} street-address`}
          required
          maxLength={160}
        />
      </div>
      <div className="form-two">
        <div className="form-field">
          <Label htmlFor={`${prefix}-postalCode`}>Postleitzahl</Label>
          <Input
            id={`${prefix}-postalCode`}
            name={`${prefix}-postalCode`}
            inputMode="numeric"
            pattern="[0-9]{5}"
            autoComplete={`${prefix === "billing" ? "billing" : "shipping"} postal-code`}
            required
          />
        </div>
        <div className="form-field">
          <Label htmlFor={`${prefix}-city`}>Ort</Label>
          <Input
            id={`${prefix}-city`}
            name={`${prefix}-city`}
            autoComplete={`${prefix === "billing" ? "billing" : "shipping"} address-level2`}
            required
            maxLength={100}
          />
        </div>
      </div>
      <p className="detail-tax">Land: Deutschland</p>
    </fieldset>
  );
}
export function CheckoutForm({
  settings,
  membership,
  cancelled,
}: {
  settings: ShopSettings;
  membership?: CatalogProduct;
  cancelled: boolean;
}) {
  const cart = useCart();
  const [different, setDifferent] = useState(false);
  const [delivery, setDelivery] = useState(
    membership
      ? "none"
      : settings.shippingEnabled
        ? "shipping"
        : settings.pickupEnabled
          ? "pickup"
          : "none",
  );
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const lines = membership
    ? [{ variantId: membership.variants[0]?.id, quantity: 1 }]
    : cart.lines;
  const items = lines.map((l) => {
    const p =
      membership ||
      cart.products.find((p) => p.variants.some((v) => v.id === l.variantId));
    return { ...l, p, v: p?.variants.find((v) => v.id === l.variantId) };
  });
  const subtotal = items.reduce(
    (sum, i) => sum + ((i.v?.price ?? i.p?.price) || 0) * i.quantity,
    0,
  );
  const shipping = delivery === "shipping" ? settings.shippingPrice : 0;
  if (!membership && !cart.hydrated)
    return <p role="status">Warenkorb wird geladen …</p>;
  if (!lines.length || items.some((i) => !i.p || !i.v))
    return (
      <div className="club-empty">
        <h2>Deine Auswahl fehlt noch.</h2>
        <Link href="/shop" className="primary-link">
          Zum Shop <ArrowUpRight size={16} />
        </Link>
      </div>
    );
  const enabled = settings.shopEnabled && settings.legalApproved;
  function address(data: FormData, prefix: string): Address {
    return {
      name: String(data.get(`${prefix}-name`) || ""),
      street: String(data.get(`${prefix}-street`) || ""),
      postalCode: String(data.get(`${prefix}-postalCode`) || ""),
      city: String(data.get(`${prefix}-city`) || ""),
      country: "DE",
    };
  }
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    setPending(true);
    setError("");
    const data = new FormData(event.currentTarget);
    const payload = {
      lines,
      email: String(data.get("email")),
      phone: String(data.get("phone") || ""),
      billingAddress: address(data, "billing"),
      ...(different && delivery === "shipping"
        ? { shippingAddress: address(data, "shipping") }
        : {}),
      deliveryMethod: delivery,
      consent: data.get("consent") === "on",
      membershipConsent: data.get("membershipConsent") === "on",
      ageConfirmed: data.get("ageConfirmed") === "on",
      birthDate: String(data.get("birthDate") || ""),
    };
    try {
      const digest = await crypto.subtle.digest(
        "SHA-256",
        new TextEncoder().encode(JSON.stringify(payload)),
      );
      const key = `cider-checkout:${Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("")}`;
      let checkoutKey = sessionStorage.getItem(key);
      if (!checkoutKey) {
        checkoutKey = crypto.randomUUID();
        sessionStorage.setItem(key, checkoutKey);
      }
      const response = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...payload, checkoutKey }),
      });
      const result = await response.json();
      if (!response.ok) {
        if (response.status === 409) sessionStorage.removeItem(key);
        throw new Error(result.error || "Bitte erneut versuchen.");
      }
      window.location.assign(result.url);
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : "Die Zahlung konnte nicht gestartet werden.",
      );
      setPending(false);
    }
  }
  return (
    <>
      {cancelled && (
        <p className="club-notice">
          Du bist zurück im Checkout. Falls eine Zahlung noch offen ist, wird
          ihr Status separat synchronisiert.
        </p>
      )}
      {!enabled && (
        <p className="club-notice">
          Der Shop wird vorbereitet. Die Zahlung ist noch nicht freigeschaltet.
        </p>
      )}
      <form onSubmit={submit} className="club-checkout-layout">
        <div className="club-checkout-fields">
          <fieldset className="checkout-fieldset">
            <legend>01 · Deine Kontaktdaten</legend>
            <p>Du bestellst als Gast. Ein Konto brauchst du nicht.</p>
            <div className="form-field">
              <Label htmlFor="email">E-Mail-Adresse</Label>
              <Input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                required
                maxLength={254}
              />
            </div>
            {membership?.requiredFields.includes("phone") && (
              <div className="form-field">
                <Label htmlFor="phone">Telefonnummer</Label>
                <Input
                  id="phone"
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  required
                  maxLength={40}
                />
              </div>
            )}
            {membership?.requiredFields.includes("birthDate") && (
              <div className="form-field">
                <Label htmlFor="birthDate">Geburtsdatum</Label>
                <Input
                  id="birthDate"
                  name="birthDate"
                  type="date"
                  autoComplete="bday"
                  required
                />
              </div>
            )}
          </fieldset>
          <AddressFields prefix="billing" title="02 · Rechnungsadresse" />
          {!membership && (
            <fieldset className="checkout-fieldset">
              <legend>03 · Versand oder Abholung</legend>
              {settings.shippingEnabled && (
                <label className="choice-label">
                  <input
                    type="radio"
                    name="delivery"
                    value="shipping"
                    checked={delivery === "shipping"}
                    onChange={() => setDelivery("shipping")}
                  />
                  Versand innerhalb Deutschlands ·{" "}
                  <Price amount={settings.shippingPrice} />
                </label>
              )}
              {settings.pickupEnabled && (
                <label className="choice-label">
                  <input
                    type="radio"
                    name="delivery"
                    value="pickup"
                    checked={delivery === "pickup"}
                    onChange={() => setDelivery("pickup")}
                  />
                  Abholung · kostenfrei
                </label>
              )}
              <p>
                {delivery === "pickup"
                  ? settings.pickupInfo
                  : settings.deliveryInfo ||
                    "Lieferinformationen werden vor Verkaufsstart ergänzt."}
              </p>
              {delivery === "shipping" && (
                <>
                  <label className="choice-label">
                    <input
                      type="checkbox"
                      checked={different}
                      onChange={(e) => setDifferent(e.target.checked)}
                    />
                    An eine andere Adresse liefern
                  </label>
                  {different && (
                    <AddressFields prefix="shipping" title="Lieferadresse" />
                  )}
                </>
              )}
            </fieldset>
          )}
          {membership && (
            <fieldset className="checkout-fieldset">
              <legend>03 · Deine Fördermitgliedschaft</legend>
              <p>{membership.name}</p>
              <dl className="checkout-member-terms">
                <dt>Beitrag</dt>
                <dd>
                  <Price amount={membership.price} />
                  {membership.recurring
                    ? ` je ${membership.intervalCount} ${membership.interval === "year" ? "Jahr(e)" : "Monat(e)"}, wiederkehrend`
                    : ", einmalige Zahlung"}
                </dd>
                <dt>Laufzeit</dt>
                <dd>{membership.termMonths} Monate</dd>
                <dt>Verlängerung</dt>
                <dd>{membership.renewalInfo}</dd>
                <dt>Beendigung</dt>
                <dd>{membership.cancellationInfo}</dd>
                <dt>Aufnahme</dt>
                <dd>
                  {membership.admissionPolicy === "automatic"
                    ? "Gemäß den bestätigten Aufnahmebedingungen"
                    : "Separater Aufnahmeentscheid durch den Verein. Eine Zahlung bestätigt noch keine Aufnahme."}
                </dd>
              </dl>
              <details>
                <summary>Geltende Mitgliedschaftsbedingungen</summary>
                <p className="whitespace-pre-line">
                  {membership.membershipTerms}
                </p>
              </details>
              <label className="choice-label">
                <input type="checkbox" name="membershipConsent" required />
                Ich beantrage die Fördermitgliedschaft und stimme den
                angezeigten Mitgliedschafts-, Beitrags- und
                Verlängerungsbedingungen zu.
              </label>
            </fieldset>
          )}
          <fieldset className="checkout-fieldset">
            <legend>{membership ? "04" : "04"} · Bestätigung</legend>
            <label className="choice-label">
              <input type="checkbox" name="consent" required />
              <span>
                Ich stimme den{" "}
                <Link href="/rechtliches/agb" target="_blank">
                  AGB
                </Link>{" "}
                zu und habe die{" "}
                <Link href="/rechtliches/widerruf" target="_blank">
                  Widerrufsinformationen
                </Link>{" "}
                sowie die{" "}
                <Link href="/rechtliches/datenschutz" target="_blank">
                  Datenschutzhinweise
                </Link>{" "}
                gelesen.
              </span>
            </label>
            {items.some((i) => i.p?.containsAlcohol) && (
              <label className="choice-label">
                <input type="checkbox" name="ageConfirmed" required />
                <span>
                  Ich erfülle die Altersanforderung von mindestens{" "}
                  {Math.max(
                    ...items
                      .filter((i) => i.p?.containsAlcohol)
                      .map((i) => i.p?.minimumAge || 0),
                  )}{" "}
                  Jahren. {settings.ageVerificationInfo}
                </span>
              </label>
            )}
            <p className="detail-tax">
              Die sichere Zahlungsseite von Stripe zeigt dir die endgültige
              Zahlungsbestätigung. Unterstützte Zahlungsart: Karte.
            </p>
          </fieldset>
        </div>
        <aside className="club-order-summary">
          <p className="eyebrow">Alles auf einen Blick</p>
          <h2>{membership ? "Dein Beitrag." : "Deine Bestellung."}</h2>
          {items.map((i) => (
            <div key={i.variantId} className="checkout-summary-item">
              <div>
                <strong>
                  {i.quantity} × {i.p!.name}
                </strong>
                <p>{i.v!.name}</p>
                <p className="detail-tax">{i.p!.taxLabel}</p>
              </div>
              <Price amount={(i.v!.price ?? i.p!.price) * i.quantity} />
            </div>
          ))}
          <div className="summary-row">
            <span>Zwischensumme</span>
            <Price amount={subtotal} />
          </div>
          <div className="summary-row">
            <span>
              {membership
                ? "Versand"
                : delivery === "pickup"
                  ? "Abholung"
                  : "Versand"}
            </span>
            <Price amount={shipping} />
          </div>
          <div className="summary-row summary-total">
            <strong>
              {membership?.recurring ? "Je Beitragsintervall" : "Gesamt"}
            </strong>
            <Price amount={subtotal + shipping} />
          </div>
          {membership?.recurring && (
            <p>
              {membership.intervalCount}{" "}
              {membership.interval === "year" ? "Jahr(e)" : "Monat(e)"} pro
              Beitragsintervall. {membership.renewalInfo}
            </p>
          )}
          {error && (
            <p className="form-error" role="alert">
              {error}
            </p>
          )}
          <Button
            type="submit"
            disabled={!enabled || pending}
            className="checkout-submit"
          >
            {pending
              ? "Zahlung wird vorbereitet …"
              : "Weiter zur sicheren Zahlung"}
            <ArrowUpRight size={17} />
          </Button>
          <p className="checkout-security">
            <LockKeyhole size={14} />
            Verschlüsselte Zahlung über Stripe
          </p>
          <Link
            href={membership ? "/mitglied-werden" : "/warenkorb"}
            className="text-link"
          >
            <ArrowLeft size={14} />
            Zurück zur Auswahl
          </Link>
        </aside>
      </form>
    </>
  );
}
