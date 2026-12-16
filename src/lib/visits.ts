import { API_BASE_URL } from "@/lib/api";

/**
 * Compteur de visites maison (voir app/visits_api.py côté serveur) : ni cookie
 * ni service tiers. Les appareils marqués « internes » (ceux de l'équipe)
 * n'envoient rien.
 */
const INTERNAL_KEY = "skinview_interne";
const ENTRY_KEY = "skinview_visit_entry";
const INTERNAL_PARAM = "sv_interne";

function storage(kind: "local" | "session"): Storage | null {
  try {
    return kind === "local" ? window.localStorage : window.sessionStorage;
  } catch {
    return null;
  }
}

export function isInternalDevice(): boolean {
  return storage("local")?.getItem(INTERNAL_KEY) === "1";
}

export function setInternalDevice(value: boolean): void {
  const local = storage("local");
  if (!local) return;
  if (value) local.setItem(INTERNAL_KEY, "1");
  else local.removeItem(INTERNAL_KEY);
}

/** ?sv_interne=1 marque l'appareil, ?sv_interne=0 le démarque. */
export function applyInternalParam(search: string): void {
  const value = new URLSearchParams(search).get(INTERNAL_PARAM);
  if (value === "1") setInternalDevice(true);
  else if (value === "0") setInternalDevice(false);
}

/** Source de l'arrivée : utm_source sinon site d'origine ; seulement à la 1re page de la visite. */
export function visitSource(search: string, referrer: string, ownHost: string, firstPage: boolean): string {
  if (!firstPage) return "-";
  const utm = new URLSearchParams(search).get("utm_source");
  if (utm) return utm.slice(0, 60);
  try {
    const host = new URL(referrer).hostname;
    return host && host !== ownHost ? host : "";
  } catch {
    return "";
  }
}

export function trackVisit(pathname: string, search: string): void {
  if (typeof window === "undefined") return;
  applyInternalParam(search);
  if (isInternalDevice() || pathname.startsWith("/admin")) return;
  const session = storage("session");
  const firstPage = session?.getItem(ENTRY_KEY) !== "1";
  session?.setItem(ENTRY_KEY, "1");
  const referrer = visitSource(search, document.referrer, window.location.hostname, firstPage);
  try {
    void fetch(`${API_BASE_URL}/v1/visit`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ path: pathname, referrer }),
      keepalive: true,
    }).catch(() => undefined);
  } catch {
    /* le compteur ne doit jamais gêner le site */
  }
}
