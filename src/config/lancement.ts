// ============================================================
//  INTERRUPTEUR DU LANCEMENT SKINVIEW
// ============================================================
//
//  true  = PRÉ-LANCEMENT : le site se visite en entier, mais les boutons
//          « Commencer mon analyse » ouvrent la liste d'attente.
//  false = SITE OUVERT : tout le monde peut lancer son analyse.
//
//  Ouverture automatique le 10 décembre 2026 à minuit (heure de Paris) :
//  les boutons « Commencer mon analyse » et la carte cadeau s'ouvrent seuls.
//  Pour ouvrir plus tôt : remplacer la ligne par  export const SITE_EN_PRELANCEMENT = false;
export const DATE_OUVERTURE = new Date("2026-12-10T00:00:00+01:00");
// Site ouvert à la vente depuis le 6 décembre 2026 (liste d’attente retirée).
export const SITE_EN_PRELANCEMENT = false;

// Titre affiché dans la fenêtre d'attente.
export const MESSAGE_OUVERTURE = "Ouverture avant Noël";

// Texte des boutons d'analyse pendant le pré-lancement, et petite ligne dessous.
export const BOUTON_PRELANCEMENT = "Recevoir mon code promo valable pour le lancement";
export const NOTE_PRELANCEMENT = "Lancement avant Noël";

// Avantage promis aux inscrites de la liste d'attente.
export const AVANTAGE_LISTE = "un code de -25 % sur votre analyse";

// Lien privé (créatrices, tests) qui débloque l'analyse pendant le pré-lancement :
//   https://skinview.fr/?acces=createurs-sv26
// L'accès reste ensuite mémorisé sur le téléphone de la personne.
export const CLE_ACCES_PRIVE = "createurs-sv26";
