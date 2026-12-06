import { describe, it, expect, vi } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { SummaryStep } from "@/components/diagnostic/SummaryStep";

const renderSummary = (onLaunch = vi.fn()) => {
  render(
    <SummaryStep
      data={{ photoFace: null, photoProfile: null, answers: {}, prenom: "Léa", email: "lea@example.com" }}
      onGoToStep={vi.fn()}
      onLaunch={onLaunch}
      offer="analyse"
      onOfferChange={vi.fn()}
      promoCode={null}
      onPromoChange={vi.fn()}
      firstQuestionStep={3}
      identityStep={10}
    />,
  );
  return onLaunch;
};

describe("Consentements avant paiement", () => {
  it("affiche quatre cases non cochées et bloque le paiement", () => {
    const onLaunch = renderSummary();
    const boxes = screen.getAllByRole("checkbox");
    expect(boxes).toHaveLength(4);
    boxes.forEach((box) => expect(box).not.toBeChecked());
    const pay = screen.getByRole("button", { name: /Payer/ });
    expect(pay).toBeDisabled();
    fireEvent.click(pay);
    expect(onLaunch).not.toHaveBeenCalled();
  });

  it("débloque le paiement seulement quand les quatre cases sont cochées", () => {
    const onLaunch = renderSummary();
    const boxes = screen.getAllByRole("checkbox");
    boxes.slice(0, 3).forEach((box) => fireEvent.click(box));
    expect(screen.getByRole("button", { name: /Payer/ })).toBeDisabled();
    fireEvent.click(boxes[3]);
    const pay = screen.getByRole("button", { name: /Payer/ });
    expect(pay).toBeEnabled();
    fireEvent.click(pay);
    expect(onLaunch).toHaveBeenCalledTimes(1);
  });

  it("ouvre les CGV et la politique de confidentialité dans un nouvel onglet", () => {
    renderSummary();
    expect(screen.getByRole("link", { name: "conditions générales de vente" })).toHaveAttribute("target", "_blank");
    expect(screen.getByRole("link", { name: "politique de confidentialité" })).toHaveAttribute("target", "_blank");
  });
});
