import { CLE_ACCES_PRIVE, SITE_EN_PRELANCEMENT } from "@/config/lancement";

export const PRIVATE_ACCESS_KEY = "skinview_acces_prive";

function storage(): Storage | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

/** Lit ?acces=... dans l'adresse ; mémorise l'accès privé s'il est valide. */
export function hasPrivateAccess(search: string = window.location.search): boolean {
  const supplied = new URLSearchParams(search).get("acces");
  const store = storage();
  if (supplied && supplied === CLE_ACCES_PRIVE) {
    try {
      store?.setItem(PRIVATE_ACCESS_KEY, CLE_ACCES_PRIVE);
    } catch {
      /* navigation privée : l'accès vaut pour cette visite seulement */
    }
    return true;
  }
  try {
    return store?.getItem(PRIVATE_ACCESS_KEY) === CLE_ACCES_PRIVE;
  } catch {
    return false;
  }
}

/** Vrai quand les boutons d'analyse doivent ouvrir la liste d'attente. */
export function isAnalysisLocked(prelaunch: boolean = SITE_EN_PRELANCEMENT, search?: string): boolean {
  return prelaunch && !hasPrivateAccess(search);
}

export const SOURCE_KEY = "skinview_source_liste";

/** Nettoie une source (mêmes règles que le backend : a-z, 0-9, _ et -). */
function cleanSource(value: string | null): string {
  return (value || "").toLowerCase().replace(/[^a-z0-9_-]/g, "").slice(0, 40);
}

/**
 * Lien direct vers la liste d'attente : skinview.fr/?liste=tiktok
 * Renvoie la source si le paramètre ?liste=... est présent (et la mémorise
 * pour la visite), sinon une chaîne vide.
 */
export function directWaitlistSource(search: string = window.location.search): string {
  const source = cleanSource(new URLSearchParams(search).get("liste"));
  if (source) {
    try {
      window.sessionStorage.setItem(SOURCE_KEY, source);
    } catch {
      /* navigation privée : la source vaut pour ce chargement seulement */
    }
  }
  return source;
}

/** Source à envoyer avec l'inscription : celle du lien, sinon « site ». */
export function waitlistSource(): string {
  try {
    return cleanSource(window.sessionStorage.getItem(SOURCE_KEY)) || "site";
  } catch {
    return "site";
  }
}
