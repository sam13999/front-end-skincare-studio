// ============================================================
//  INTERRUPTEUR DU LANCEMENT SKINVIEW
// ============================================================
//
//  true  = PRÉ-LANCEMENT : le site se visite en entier, mais les boutons
//          « Commencer mon analyse » ouvrent la liste d'attente.
//  false = SITE OUVERT : tout le monde peut lancer son analyse.
//
//  Le jour du lancement : remplacer true par false, c'est tout.
export const SITE_EN_PRELANCEMENT = true;

// Titre affiché dans la fenêtre d'attente.
export const MESSAGE_OUVERTURE = "Ouverture avant Noël";

// Avantage promis aux inscrites de la liste d'attente.
export const AVANTAGE_LISTE = "un code de -25 % sur votre analyse";

// Lien privé (créatrices, tests) qui débloque l'analyse pendant le pré-lancement :
//   https://skinview.fr/?acces=createurs-sv26
// L'accès reste ensuite mémorisé sur le téléphone de la personne.
export const CLE_ACCES_PRIVE = "createurs-sv26";
