import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { afterEach, describe, expect, it, vi } from "vitest";
import { DiagnosticProvider } from "@/context/DiagnosticContext";
import { CLE_ACCES_PRIVE } from "@/config/lancement";
import { PRIVATE_ACCESS_KEY, hasPrivateAccess, isAnalysisLocked } from "@/lib/prelaunch";
import SkinViewLanding from "@/pages/SkinViewLanding";

vi.mock("@/components/diagnostic/DiagnosticFlow", () => ({ default: () => <div>flux-analyse</div> }));

function renderLanding(prelaunch: boolean) {
  return render(
    <MemoryRouter>
      <DiagnosticProvider prelaunch={prelaunch}>
        <SkinViewLanding />
      </DiagnosticProvider>
    </MemoryRouter>,
  );
}

afterEach(() => {
  localStorage.clear();
  vi.restoreAllMocks();
});

describe("mode pré-lancement", () => {
  it("verrouille l'analyse sauf avec le lien privé, qui est mémorisé", () => {
    expect(isAnalysisLocked(true, "")).toBe(true);
    expect(isAnalysisLocked(false, "")).toBe(false);
    expect(hasPrivateAccess("?acces=mauvaise-cle")).toBe(false);
    expect(hasPrivateAccess(`?acces=${CLE_ACCES_PRIVE}`)).toBe(true);
    expect(localStorage.getItem(PRIVATE_ACCESS_KEY)).toBe(CLE_ACCES_PRIVE);
    expect(isAnalysisLocked(true, "")).toBe(false);
  });

  it("ouvre la liste d'attente au lieu de l'analyse et inscrit l'e-mail", async () => {
    const fetchMock = vi.spyOn(window, "fetch").mockResolvedValue(new Response(JSON.stringify({ ok: true })));
    renderLanding(true);

    expect(screen.queryByRole("button", { name: /Commencer mon analyse/ })).not.toBeInTheDocument();
    expect(screen.getAllByText("Lancement avant Noël").length).toBeGreaterThan(0);
    fireEvent.click(screen.getAllByRole("button", { name: /Recevoir mon code promo valable pour le lancement/ })[0]);
    const dialog = screen.getByRole("dialog", { name: "Ouverture avant Noël" });
    expect(dialog).toBeInTheDocument();
    expect(screen.queryByText("flux-analyse")).not.toBeInTheDocument();

    fireEvent.change(screen.getByLabelText("Votre e-mail"), { target: { value: "pas-un-mail" } });
    fireEvent.click(screen.getByRole("button", { name: "Me prévenir de l’ouverture" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Vérifiez votre adresse e-mail.");
    expect(fetchMock).not.toHaveBeenCalled();

    fireEvent.change(screen.getByLabelText("Votre e-mail"), { target: { value: "lea@exemple.fr" } });
    fireEvent.click(screen.getByRole("button", { name: "Me prévenir de l’ouverture" }));
    await waitFor(() => expect(screen.getByText(/C’est noté/)).toBeInTheDocument());
    const [url, init] = fetchMock.mock.calls[0];
    expect(String(url)).toMatch(/\/v1\/waitlist$/);
    expect(JSON.parse(String((init as RequestInit).body))).toEqual({ email: "lea@exemple.fr", source: "site" });
  });

  it("laisse passer vers l'analyse quand le site est ouvert", () => {
    renderLanding(false);
    fireEvent.click(screen.getAllByRole("button", { name: /Commencer mon analyse/ })[0]);
    expect(screen.getByText("flux-analyse")).toBeInTheDocument();
    expect(screen.queryByRole("dialog", { name: "Ouverture avant Noël" })).not.toBeInTheDocument();
  });
});

describe("lien direct vers la liste d'attente", () => {
  afterEach(() => {
    sessionStorage.clear();
    window.history.replaceState(null, "", "/");
  });

  it("ouvre la fenêtre dès l'arrivée et envoie la source du lien", async () => {
    window.history.replaceState(null, "", "/?liste=TikTok_Bio!");
    const fetchMock = vi.spyOn(window, "fetch").mockResolvedValue(new Response(JSON.stringify({ ok: true })));
    renderLanding(true);

    const field = await screen.findByRole("textbox");
    fireEvent.change(field, { target: { value: "lea@exemple.fr" } });
    fireEvent.submit(field.closest("form")!);

    await waitFor(() => expect(fetchMock).toHaveBeenCalled());
    const body = JSON.parse(String(fetchMock.mock.calls[0][1]?.body));
    expect(body).toEqual({ email: "lea@exemple.fr", source: "tiktok_bio" });
  });

  it("n'ouvre rien sans le paramètre, et la source reste « site »", () => {
    renderLanding(true);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("n'ouvre rien une fois le site lancé", () => {
    window.history.replaceState(null, "", "/?liste=tiktok");
    renderLanding(false);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });
});
