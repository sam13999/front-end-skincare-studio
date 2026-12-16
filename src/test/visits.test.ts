import { afterEach, describe, expect, it, vi } from "vitest";
import { applyInternalParam, isInternalDevice, setInternalDevice, trackVisit, visitSource } from "@/lib/visits";

afterEach(() => {
  window.localStorage.clear();
  window.sessionStorage.clear();
  vi.restoreAllMocks();
});

describe("visits", () => {
  it("marque et démarque l'appareil via le paramètre", () => {
    applyInternalParam("?sv_interne=1");
    expect(isInternalDevice()).toBe(true);
    applyInternalParam("?sv_interne=0");
    expect(isInternalDevice()).toBe(false);
  });

  it("n'envoie rien depuis un appareil interne ni sur /admin", () => {
    const send = vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response("{}"));
    setInternalDevice(true);
    trackVisit("/tarif", "");
    setInternalDevice(false);
    trackVisit("/admin", "");
    expect(send).not.toHaveBeenCalled();
  });

  it("envoie la page et la source seulement à la première page de la visite", () => {
    const send = vi.spyOn(globalThis, "fetch").mockResolvedValue(new Response("{}"));
    trackVisit("/tarif", "?utm_source=tiktok");
    trackVisit("/", "");
    const bodies = send.mock.calls.map((call) => JSON.parse(String((call[1] as RequestInit).body)));
    expect(bodies).toEqual([{ path: "/tarif", referrer: "tiktok" }, { path: "/", referrer: "-" }]);
  });

  it("ignore le propre site comme origine", () => {
    expect(visitSource("", "https://skinview.fr/tarif", "skinview.fr", true)).toBe("");
    expect(visitSource("", "https://www.tiktok.com/", "skinview.fr", true)).toBe("www.tiktok.com");
  });
});
