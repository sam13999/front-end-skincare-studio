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
