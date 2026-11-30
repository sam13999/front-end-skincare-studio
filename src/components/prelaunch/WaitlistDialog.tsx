import { FormEvent, useEffect, useRef, useState } from "react";
import { AVANTAGE_LISTE, MESSAGE_OUVERTURE } from "@/config/lancement";
import { joinWaitlist } from "@/lib/api";
import "./WaitlistDialog.css";

interface WaitlistDialogProps {
  onClose: () => void;
}

export default function WaitlistDialog({ onClose }: WaitlistDialogProps) {
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    inputRef.current?.focus();
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, [onClose]);

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const value = email.trim();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s.]{2,}$/.test(value)) {
      setError("Vérifiez votre adresse e-mail.");
      return;
    }
    setError(null);
    setState("sending");
    try {
      await joinWaitlist(value);
      setState("done");
    } catch (err) {
      setState("idle");
      setError(err instanceof Error ? err.message : "Une erreur est survenue. Merci de réessayer.");
    }
  };

  return (
    <div className="sv-wait-backdrop" onClick={onClose}>
      <div
        className="sv-wait"
        role="dialog"
        aria-modal="true"
        aria-labelledby="sv-wait-title"
        onClick={(event) => event.stopPropagation()}
      >
        <button type="button" className="sv-wait-close" onClick={onClose} aria-label="Fermer">×</button>
        <p className="sv-wait-kicker">SkinView arrive</p>
        <h2 id="sv-wait-title">{MESSAGE_OUVERTURE}</h2>
        {state === "done" ? (
          <>
            <p className="sv-wait-text">C’est noté&nbsp;! Vous serez prévenue dès l’ouverture, avec {AVANTAGE_LISTE}.</p>
            <button type="button" className="sv-wait-btn" onClick={onClose}>Continuer la visite</button>
          </>
        ) : (
          <>
            <p className="sv-wait-text">
              Les analyses ouvrent très bientôt. Laissez votre e-mail&nbsp;: vous serez prévenue en premier, avec {AVANTAGE_LISTE}.
            </p>
            <form onSubmit={submit} noValidate>
              <label className="sv-wait-label" htmlFor="sv-wait-email">Votre e-mail</label>
              <input
                ref={inputRef}
                id="sv-wait-email"
                type="email"
                inputMode="email"
                autoComplete="email"
                placeholder="prenom@exemple.fr"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? "sv-wait-error" : undefined}
              />
              {error && <p className="sv-wait-error" id="sv-wait-error" role="alert">{error}</p>}
              <button type="submit" className="sv-wait-btn" disabled={state === "sending"}>
                {state === "sending" ? "Inscription…" : "Me prévenir de l’ouverture"}
              </button>
            </form>
            <p className="sv-wait-note">Votre e-mail sert uniquement à vous prévenir de l’ouverture.</p>
          </>
        )}
      </div>
    </div>
  );
}
