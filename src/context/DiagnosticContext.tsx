import { createContext, useContext, useState, ReactNode } from "react";
import DiagnosticFlow from "@/components/diagnostic/DiagnosticFlow";
import WaitlistDialog from "@/components/prelaunch/WaitlistDialog";
import { BOUTON_PRELANCEMENT, NOTE_PRELANCEMENT, SITE_EN_PRELANCEMENT } from "@/config/lancement";
import { directWaitlistSource, isAnalysisLocked } from "@/lib/prelaunch";
import type { Offer } from "@/lib/api";

interface DiagnosticContextValue {
  open: (offer?: Offer) => void;
  close: () => void;
  isOpen: boolean;
  /** Vrai en pré-lancement sans accès privé : les boutons mènent à la liste d'attente. */
  locked: boolean;
}

const DiagnosticContext = createContext<DiagnosticContextValue | undefined>(undefined);

interface DiagnosticProviderProps {
  children: ReactNode;
  /** Pour les tests : force le mode pré-lancement. Par défaut, l'interrupteur de src/config/lancement.ts. */
  prelaunch?: boolean;
}

export const DiagnosticProvider = ({ children, prelaunch = SITE_EN_PRELANCEMENT }: DiagnosticProviderProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [locked] = useState(() => isAnalysisLocked(prelaunch));
  // Lien direct (?liste=tiktok) : la fenêtre d'inscription s'ouvre dès l'arrivée.
  const [waitlistOpen, setWaitlistOpen] = useState(() => locked && directWaitlistSource() !== "");
  const [offer, setOffer] = useState<Offer>("analyse");
  const open = (chosen?: Offer) => {
    if (locked) {
      setWaitlistOpen(true);
      return;
    }
    setOffer(chosen === "suivi" ? "suivi" : "analyse");
    setIsOpen(true);
  };
  return (
    <DiagnosticContext.Provider value={{ open, close: () => setIsOpen(false), isOpen, locked }}>
      {isOpen ? <DiagnosticFlow initialOffer={offer} onClose={() => setIsOpen(false)} /> : children}
      {waitlistOpen && <WaitlistDialog onClose={() => setWaitlistOpen(false)} />}
    </DiagnosticContext.Provider>
  );
};

export const useDiagnostic = () => {
  const ctx = useContext(DiagnosticContext);
  if (!ctx) throw new Error("useDiagnostic must be used within DiagnosticProvider");
  return ctx;
};

/** Libellés des boutons d'analyse, adaptés au pré-lancement. */
export const useStartLabels = (start = "Commencer mon analyse", note = "et recevoir ma routine skincare sur mesure") => {
  const { locked } = useDiagnostic();
  return locked
    ? { start: BOUTON_PRELANCEMENT, suivi: BOUTON_PRELANCEMENT, note: NOTE_PRELANCEMENT }
    : { start, suivi: "Choisir le suivi", note };
};
