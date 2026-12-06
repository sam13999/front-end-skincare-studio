import { useEffect, useState, type ReactNode } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Check, Copy, Gift, Loader2 } from "lucide-react";
import {
  OFFERS,
  checkPromo,
  confirmGift,
  formatEuros,
  startGiftCheckout,
  type GiftResponse,
  type Offer,
  type PromoCheckResponse,
} from "@/lib/api";
import { useDiagnostic } from "@/context/DiagnosticContext";
import "@/components/diagnostic/DiagnosticFlow.css";

const EMAIL_PATTERN = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;

const Shell = ({ eyebrow, title, children }: { eyebrow: string; title: string; children: ReactNode }) => (
  <div className="svd-shell">
    <main className="svd-scroll">
      <div className="svd-content">
        <section className="svd-step" aria-labelledby="gift-title">
          <div className="svd-intro">
            <p className="svd-eyebrow">{eyebrow}</p>
            <h2 id="gift-title">{title}</h2>
          </div>
          {children}
        </section>
      </div>
    </main>
  </div>
);

const formatDate = (iso?: string) => {
  if (!iso) return "";
  const [year, month, day] = iso.split("-");
  return `${day}/${month}/${year}`;
};

export const CarteCadeau = () => {
  const { locked } = useDiagnostic();
  const [params] = useSearchParams();
  const [offer, setOffer] = useState<Offer>(params.get("offre") === "suivi" ? "suivi" : "analyse");
  const [email, setEmail] = useState("");
  const [promoInput, setPromoInput] = useState("");
  const [promo, setPromo] = useState<PromoCheckResponse | null>(null);
  const [promoError, setPromoError] = useState<string | null>(null);
  const [checkingPromo, setCheckingPromo] = useState(false);
  const [cgv, setCgv] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const basePrice = OFFERS[offer].price;
  const percent = promo?.percent ?? 0;
  const finalPrice = Math.round(basePrice * (100 - percent)) / 100;
  const emailOk = EMAIL_PATTERN.test(email.trim());

  const changeOffer = (next: Offer) => {
    setOffer(next);
    setPromo(null);
    setPromoError(null);
  };

  const applyPromo = async () => {
    const code = promoInput.trim();
    if (!code) return;
    setCheckingPromo(true);
    setPromoError(null);
    try {
      const result = await checkPromo(code, offer);
      if (result.percent >= 100) throw new Error("Ce code ne peut pas servir à acheter une carte cadeau.");
      setPromo(result);
    } catch (exc) {
      setPromo(null);
      setPromoError(exc instanceof Error ? exc.message : "Ce code promo n’est pas valide.");
    } finally {
      setCheckingPromo(false);
    }
  };

  const pay = async () => {
    setLoading(true);
    setError(null);
    try {
      const { checkout_url } = await startGiftCheckout(offer, email.trim(), promo?.code);
      window.location.assign(checkout_url);
    } catch (exc) {
      setError(exc instanceof Error ? exc.message : "Le paiement n’a pas pu démarrer.");
      setLoading(false);
    }
  };

  if (locked) {
    return (
      <Shell eyebrow="Carte cadeau" title="Offrir SkinView">
        <div className="svd-result">
          <p className="svd-summary-message">La carte cadeau sera disponible dès l’ouverture du site, le 10 décembre.</p>
          <Link to="/" className="svd-secondary svd-full">Retour à l’accueil</Link>
        </div>
      </Shell>
    );
  }

  return (
    <Shell eyebrow="Carte cadeau" title="Offrir SkinView">
      <p className="svd-summary-message">
        Offrez une analyse de peau complète et une routine sur mesure. Vous recevez un code cadeau par e-mail, à transmettre
        à la personne de votre choix. Il est valable 6 mois.
      </p>

      <div className="svd-checkout">
        <p className="svd-summary-label">L’offre à offrir</p>
        <div className="svd-offer-options" role="radiogroup" aria-label="L’offre à offrir">
          {(Object.keys(OFFERS) as Offer[]).map((key) => (
            <button
              key={key}
              type="button"
              role="radio"
              aria-checked={offer === key}
              aria-pressed={offer === key}
              className="svd-choice svd-offer"
              onClick={() => changeOffer(key)}
              disabled={loading}
            >
              <span>{OFFERS[key].label}</span>
              <strong>{formatEuros(OFFERS[key].price)}</strong>
            </button>
          ))}
        </div>

        <div className="svd-field">
          <label htmlFor="gift-email">Votre e-mail (pour recevoir le code)</label>
          <input
            id="gift-email"
            type="email"
            inputMode="email"
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="vous@exemple.fr"
            disabled={loading}
          />
        </div>

        {promo ? (
          <div className="svd-promo-applied">
            <span>Code <strong>{promo.code}</strong> : −{promo.percent}&nbsp;%</span>
            <button type="button" className="svd-text-button" onClick={() => { setPromo(null); setPromoInput(""); }} disabled={loading}>Retirer</button>
          </div>
        ) : (
          <div className="svd-field svd-promo">
            <label htmlFor="gift-promo">Code promo</label>
            <div className="svd-promo-row">
              <input
                id="gift-promo"
                value={promoInput}
                onChange={(event) => setPromoInput(event.target.value)}
                onKeyDown={(event) => { if (event.key === "Enter") void applyPromo(); }}
                placeholder="Facultatif"
                autoCapitalize="characters"
                autoComplete="off"
                maxLength={32}
                disabled={loading}
              />
              <button type="button" className="svd-secondary" onClick={applyPromo} disabled={!promoInput.trim() || checkingPromo || loading}>
                {checkingPromo ? <Loader2 className="svd-spinner" aria-hidden="true" /> : "Appliquer"}
              </button>
            </div>
            {promoError && <p className="svd-error" role="alert">{promoError}</p>}
          </div>
        )}

        <div className="svd-total">
          <span>Total</span>
          <span>{percent > 0 && <s>{formatEuros(basePrice)}</s>} <strong>{formatEuros(finalPrice)}</strong></span>
        </div>

        <fieldset className="svd-consents" disabled={loading}>
          <legend className="svd-summary-label">Avant de valider</legend>
          <label className="svd-consent">
            <input type="checkbox" checked={cgv} onChange={(event) => setCgv(event.target.checked)} />
            <span>
              J’ai lu et j’accepte les <a href={`${import.meta.env.BASE_URL}cgv`} target="_blank" rel="noopener noreferrer">conditions générales de vente</a>.
              La carte est valable 6 mois ; je peux annuler mon achat sous 14 jours tant que le code n’a pas servi.
            </span>
          </label>
        </fieldset>

        <button type="button" className="svd-primary svd-full" onClick={pay} disabled={loading || !cgv || !emailOk} aria-busy={loading}>
          {loading ? <><Loader2 className="svd-spinner" aria-hidden="true" /> Redirection vers le paiement…</> : `Payer ${formatEuros(finalPrice)} et recevoir le code`}
        </button>
        {error && <p className="svd-error" role="alert">{error}</p>}
        {(!cgv || !emailOk) && !loading && <p className="svd-secure-note">Indiquez votre e-mail et cochez la case pour continuer.</p>}
        <p className="svd-secure-note">Paiement sécurisé par Stripe.</p>
        <Link to="/" className="svd-secondary svd-full">Retour à l’accueil</Link>
      </div>
    </Shell>
  );
};

export const CarteCadeauMerci = () => {
  const [params] = useSearchParams();
  const checkoutId = params.get("cs") || "";
  const [state, setState] = useState<"checking" | "paid" | "pending" | "error">("checking");
  const [gift, setGift] = useState<GiftResponse | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (!checkoutId) {
      setState("error");
      return;
    }
    let cancelled = false;
    const run = async () => {
      for (let attempt = 0; attempt < 6 && !cancelled; attempt += 1) {
        try {
          const result = await confirmGift(checkoutId);
          if (result.status === "paid" && result.code) {
            if (!cancelled) {
              setGift(result);
              setState("paid");
            }
            return;
          }
        } catch {
          /* on réessaie */
        }
        await new Promise((resolve) => window.setTimeout(resolve, 2500));
      }
      if (!cancelled) setState("pending");
    };
    void run();
    return () => { cancelled = true; };
  }, [checkoutId]);

  const copy = async () => {
    if (!gift?.code) return;
    try {
      await navigator.clipboard.writeText(gift.code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch { /* copie indisponible : le code reste affiché */ }
  };

  if (state === "checking") {
    return (
      <Shell eyebrow="Carte cadeau" title="Confirmation en cours…">
        <p className="svd-summary-message" style={{ textAlign: "center" }}>
          <Loader2 className="svd-spinner" aria-hidden="true" /> Nous vérifions votre paiement.
        </p>
      </Shell>
    );
  }
  if (state === "paid" && gift) {
    return (
      <Shell eyebrow="Paiement confirmé" title="Merci ! Voici votre carte cadeau.">
        <div className="svd-result" role="status">
          <div className="svd-summary-card" style={{ flexDirection: "column", alignItems: "center", gap: 10, textAlign: "center" }}>
            <Gift aria-hidden="true" />
            <p className="svd-summary-label">{gift.label} · valable jusqu’au {formatDate(gift.expires_on)}</p>
            <p style={{ fontSize: 26, letterSpacing: ".06em", fontWeight: 500 }}>{gift.code}</p>
            <button type="button" className="svd-secondary" onClick={copy}>
              {copied ? <><Check aria-hidden="true" /> Copié</> : <><Copy aria-hidden="true" /> Copier le code</>}
            </button>
          </div>
          <p className="svd-summary-message">
            Pour l’utiliser, la personne à qui vous l’offrez va sur skinview.fr, lance son analyse, choisit l’offre
            « {gift.label} » et saisit ce code dans « Code promo » au récapitulatif : le total passe à 0&nbsp;€.
          </p>
          <p className="svd-summary-message">
            {gift.emailed && gift.email ? <>Le code vous a aussi été envoyé à <strong>{gift.email}</strong>. </> : null}
            Un reçu de paiement vous a été envoyé par Stripe.
          </p>
          <Link to="/" className="svd-secondary svd-full">Retour à l’accueil</Link>
        </div>
      </Shell>
    );
  }
  return (
    <Shell eyebrow="Carte cadeau" title={state === "pending" ? "Paiement en cours de confirmation" : "Lien incomplet"}>
      <div className="svd-result" role="status">
        <p className="svd-summary-message">
          {state === "pending"
            ? "Votre paiement est bien parti, sa confirmation prend juste un peu plus de temps que prévu. Vous recevrez votre code cadeau par e-mail dans quelques minutes. Sans nouvelles, écrivez à contact@skinview.fr."
            : "Nous n’avons pas pu retrouver votre achat à partir de ce lien. Écrivez-nous à contact@skinview.fr."}
        </p>
        <Link to="/" className="svd-secondary svd-full">Retour à l’accueil</Link>
      </div>
    </Shell>
  );
};

export default CarteCadeau;
