import { useState } from "react";
import { DiagnosticData, getVisibleQuestions } from "./types";
import { Loader2, Pencil } from "lucide-react";
import { OFFERS, checkPromo, formatEuros, type Offer, type PhotoCheckResponse, type PromoCheckResponse } from "@/lib/api";

type ConsentKey = "photos" | "cgv" | "execution" | "majorite";
const CONSENT_KEYS: ConsentKey[] = ["photos", "cgv", "execution", "majorite"];

const legalHref = (path: string) => `${import.meta.env.BASE_URL}${path}`;

const LegalLink = ({ path, children }: { path: string; children: string }) => (
  <a href={legalHref(path)} target="_blank" rel="noopener noreferrer">{children}</a>
);

interface SummaryStepProps {
  data: DiagnosticData;
  onGoToStep: (step: number) => void;
  onLaunch: () => void;
  launching?: boolean;
  launchStage?: "session" | "photos" | "checking" | "payment" | null;
  launched?: boolean;
  photoProblems?: PhotoCheckResponse["problems"];
  offer: Offer;
  onOfferChange: (offer: Offer) => void;
  promoCode: string | null;
  onPromoChange: (code: string | null) => void;
  firstQuestionStep: number;
  identityStep: number;
}

export const SummaryStep = ({
  data,
  onGoToStep,
  onLaunch,
  firstQuestionStep,
  identityStep,
  launching = false,
  launchStage = null,
  launched = false,
  photoProblems = [],
  offer,
  onOfferChange,
  promoCode,
  onPromoChange,
}: SummaryStepProps) => {
  const [promoInput, setPromoInput] = useState(promoCode ?? "");
  const [promo, setPromo] = useState<PromoCheckResponse | null>(null);
  const [promoError, setPromoError] = useState<string | null>(null);
  const [checkingPromo, setCheckingPromo] = useState(false);
  const [consents, setConsents] = useState<Record<ConsentKey, boolean>>({
    photos: false,
    cgv: false,
    execution: false,
    majorite: false,
  });
  const allConsentsGiven = CONSENT_KEYS.every((key) => consents[key]);

  const basePrice = OFFERS[offer].price;
  const percent = promo?.percent ?? 0;
  const finalPrice = Math.round(basePrice * (100 - percent)) / 100;

  const applyPromo = async () => {
    const code = promoInput.trim();
    if (!code) return;
    setCheckingPromo(true);
    setPromoError(null);
    try {
      const result = await checkPromo(code, offer);
      setPromo(result);
      onPromoChange(result.code);
    } catch (error) {
      setPromo(null);
      onPromoChange(null);
      setPromoError(error instanceof Error ? error.message : "Ce code promo n’est pas valide.");
    } finally {
      setCheckingPromo(false);
    }
  };

  const removePromo = () => {
    setPromo(null);
    setPromoInput("");
    setPromoError(null);
    onPromoChange(null);
  };

  const renderAnswer = (key: string) => {
    const value = data.answers[key];
    if (!value) return "—";
    return Array.isArray(value) ? value.join(", ") : value;
  };

  return (
    <section className="svd-step svd-summary" aria-labelledby="summary-title">
      <div className="svd-step-intro">
        <p className="svd-eyebrow">Vérification</p>
        <h2 id="summary-title">Récapitulatif</h2>
        <p>Vérifiez vos informations avant de lancer l’analyse.</p>
      </div>

      <div className="svd-summary-photos">
        {[
          { label: "Face", photo: data.photoFace, step: 1 },
          { label: "Vue 3/4", photo: data.photoProfile, step: 2 },
        ].map((item) => (
          <div key={item.label} className="svd-summary-photo-wrap">
            <div className="svd-summary-photo">
              {item.photo && <img src={item.photo} alt={item.label} />}
              <button
                type="button"
                onClick={() => onGoToStep(item.step)}
                className="svd-icon-button"
                aria-label={`Modifier la photo ${item.label}`}
              >
                <Pencil aria-hidden="true" />
              </button>
            </div>
            <span>{item.label}</span>
          </div>
        ))}
      </div>

      <div className="svd-summary-card">
        <div>
          <p className="svd-summary-label">Coordonnées</p>
          <p className="svd-summary-value">{data.prenom || "—"} · {data.email || "—"}</p>
        </div>
        <button
          type="button"
          onClick={() => onGoToStep(identityStep)}
          className="svd-text-button"
          aria-label="Modifier les coordonnées"
        >
          <Pencil aria-hidden="true" />
        </button>
      </div>

      <div className="svd-summary-answers">
        {getVisibleQuestions(data.answers).map((question, index) => (
          <div key={question.id} className="svd-summary-card">
            <div>
              <p className="svd-summary-label">{question.title}</p>
              <p className="svd-summary-value">{renderAnswer(question.key)}</p>
            </div>
            <button
              type="button"
              onClick={() => onGoToStep(index + firstQuestionStep)}
              className="svd-text-button"
              aria-label={`Modifier : ${question.title}`}
            >
              <Pencil aria-hidden="true" />
            </button>
          </div>
        ))}
      </div>

      {launched ? (
        <div className="svd-result" role="status">
          <p>Votre demande est reçue. Votre rapport sera vérifié par notre équipe puis envoyé à {data.email} sous 24 heures après votre demande.</p>
        </div>
      ) : (
        <div className="svd-checkout">
          {photoProblems.length > 0 && (
            <div className="svd-photo-recheck" role="alert">
              <p><strong>Une photo est à reprendre avant de continuer.</strong> Rien n’a été payé.</p>
              {photoProblems.map((problem) => (
                <div key={problem.photo} className="svd-photo-recheck-item">
                  <p>{problem.photo === "side" ? "Vue 3/4" : "Photo de face"} : {problem.message}</p>
                  <button type="button" className="svd-secondary" onClick={() => onGoToStep(problem.photo === "side" ? 2 : 1)}>
                    Reprendre la {problem.photo === "side" ? "vue 3/4" : "photo de face"}
                  </button>
                </div>
              ))}
            </div>
          )}
          <p className="svd-summary-label">Votre formule</p>
          <div className="svd-offer-options" role="radiogroup" aria-label="Votre formule">
            {(Object.keys(OFFERS) as Offer[]).map((key) => (
              <button
                key={key}
                type="button"
                role="radio"
                aria-checked={offer === key}
                aria-pressed={offer === key}
                className="svd-choice svd-offer"
                onClick={() => onOfferChange(key)}
                disabled={launching}
              >
                <span>{OFFERS[key].label}</span>
                <strong>{formatEuros(OFFERS[key].price)}</strong>
              </button>
            ))}
          </div>

          {promo ? (
            <div className="svd-promo-applied">
              <span>Code <strong>{promo.code}</strong> : −{promo.percent}&nbsp;%</span>
              <button type="button" className="svd-text-button" onClick={removePromo} disabled={launching}>Retirer</button>
            </div>
          ) : (
            <div className="svd-field svd-promo">
              <label htmlFor="promo">Code promo</label>
              <div className="svd-promo-row">
                <input
                  id="promo"
                  value={promoInput}
                  onChange={(event) => setPromoInput(event.target.value)}
                  onKeyDown={(event) => { if (event.key === "Enter") void applyPromo(); }}
                  placeholder="Facultatif"
                  autoCapitalize="characters"
                  autoComplete="off"
                  maxLength={32}
                  disabled={launching}
                />
                <button
                  type="button"
                  className="svd-secondary"
                  onClick={applyPromo}
                  disabled={!promoInput.trim() || checkingPromo || launching}
                >
                  {checkingPromo ? <Loader2 className="svd-spinner" aria-hidden="true" /> : "Appliquer"}
                </button>
              </div>
              {promoError && <p className="svd-error" role="alert">{promoError}</p>}
            </div>
          )}

          <div className="svd-total">
            <span>Total</span>
            <span>
              {percent > 0 && <s>{formatEuros(basePrice)}</s>} <strong>{formatEuros(finalPrice)}</strong>
            </span>
          </div>

          <p className="svd-delay-note">Rapport vérifié par notre équipe puis envoyé par e-mail sous 24 heures ouvrées après la commande.</p>

          <fieldset className="svd-consents" disabled={launching}>
            <legend className="svd-summary-label">Avant de valider</legend>
            {CONSENT_KEYS.map((key) => (
              <label key={key} className="svd-consent">
                <input
                  type="checkbox"
                  checked={consents[key]}
                  onChange={(event) => setConsents((previous) => ({ ...previous, [key]: event.target.checked }))}
                />
                <span>
                  {key === "photos" && (
                    <>J’accepte que mes photos et les informations sur ma peau, qui peuvent révéler des éléments liés à ma santé, soient traitées pour réaliser mon analyse, comme décrit dans la <LegalLink path="confidentialite">politique de confidentialité</LegalLink>.</>
                  )}
                  {key === "cgv" && (
                    <>J’ai lu et j’accepte les <LegalLink path="cgv">conditions générales de vente</LegalLink>.</>
                  )}
                  {key === "execution" && (
                    <>Je demande l’exécution immédiate du service et je reconnais perdre mon droit de rétractation une fois mon rapport livré.</>
                  )}
                  {key === "majorite" && <>J’ai 18 ans ou plus.</>}
                </span>
              </label>
            ))}
          </fieldset>

          <button type="button" className="svd-primary svd-full" onClick={onLaunch} disabled={launching || !allConsentsGiven} aria-busy={launching}>
            {launching ? (
              <><Loader2 className="svd-spinner" aria-hidden="true" /> {launchStage === "session" ? "Préparation…" : launchStage === "photos" ? "Envoi des photos…" : launchStage === "checking" ? "Vérification de vos photos…" : "Redirection vers le paiement…"}</>
            ) : finalPrice === 0 ? (
              "Lancer mon analyse"
            ) : (
              `Payer ${formatEuros(finalPrice)} et lancer mon analyse`
            )}
          </button>
          {!allConsentsGiven && !launching && <p className="svd-secure-note">Cochez les quatre cases pour continuer.</p>}
          {finalPrice > 0 && <p className="svd-secure-note">Paiement sécurisé par Stripe. Votre analyse démarre dès la confirmation du paiement.</p>}
        </div>
      )}
    </section>
  );
};

