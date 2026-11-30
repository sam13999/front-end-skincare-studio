import { createContext, useContext, useState, ReactNode } from "react";
import DiagnosticFlow from "@/components/diagnostic/DiagnosticFlow";
import WaitlistDialog from "@/components/prelaunch/WaitlistDialog";
import { SITE_EN_PRELANCEMENT } from "@/config/lancement";
import { isAnalysisLocked } from "@/lib/prelaunch";
import type { Offer } from "@/lib/api";

interface DiagnosticContextValue {
  open: (offer?: Offer) => void;
  close: () => void;
  isOpen: boolean;
}

const DiagnosticContext = createContext<DiagnosticContextValue | undefined>(undefined);

interface DiagnosticProviderProps {
  children: ReactNode;
  /** Pour les tests : force le mode pré-lancement. Par défaut, l'interrupteur de src/config/lancement.ts. */
  prelaunch?: boolean;
}

export const DiagnosticProvider = ({ children, prelaunch = SITE_EN_PRELANCEMENT }: DiagnosticProviderProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [waitlistOpen, setWaitlistOpen] = useState(false);
  const [locked] = useState(() => isAnalysisLocked(prelaunch));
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
    <DiagnosticContext.Provider value={{ open, close: () => setIsOpen(false), isOpen }}>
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
