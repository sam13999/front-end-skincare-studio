import { Fragment, type ReactNode } from "react";
import { Link } from "react-router-dom";
import PageShell from "@/components/PageShell";

type Block = string | string[];
type Section = { title: string; blocks: Block[] };

const EDITOR = "Samir Kessai, entrepreneur individuel (EI), nom commercial SkinView";
const ADDRESS = "213 chemin vicinal de Morgiou, 13009 Marseille, France";
const UPDATED = "10 décembre 2026";
const MEDIATOR =
  "Le médiateur de la consommation de SkinView est en cours de désignation. Ses coordonnées seront publiées ici prochainement. En attendant, toute réclamation peut être adressée à contact@skinview.fr.";

const LegalLayout = ({ title, description, intro, sections }: {
  title: string;
  description: string;
  intro?: ReactNode;
  sections: Section[];
}) => (
  <PageShell title={`${title} | SkinView`} description={description}>
    <article className="mx-auto max-w-[760px] px-5 py-12 sm:px-6 sm:py-16">
      <p className="font-sans text-[10px] uppercase tracking-[0.24em] text-muted-foreground">Informations légales</p>
      <h1 className="mt-3 font-serif text-[2.2rem] leading-[1.05] tracking-[-0.02em] sm:text-[2.8rem]">{title}</h1>
      <p className="mt-3 font-sans text-sm text-muted-foreground">En vigueur au {UPDATED}.</p>
      {intro && <div className="mt-6 font-sans text-[15px] leading-relaxed">{intro}</div>}
      {sections.map((section) => (
        <section key={section.title} className="mt-9">
          <h2 className="font-serif text-[1.35rem] leading-tight">{section.title}</h2>
          {section.blocks.map((block, index) => (
            <Fragment key={index}>
              {Array.isArray(block) ? (
                <ul className="mt-3 list-disc space-y-1.5 pl-5 font-sans text-[15px] leading-relaxed">
                  {block.map((item) => <li key={item}>{item}</li>)}
                </ul>
              ) : (
                <p className="mt-3 font-sans text-[15px] leading-relaxed">{block}</p>
              )}
            </Fragment>
          ))}
        </section>
      ))}
      <nav className="mt-12 border-t pt-6 font-sans text-sm" aria-label="Informations légales">
        <Link className="underline underline-offset-4" to="/mentions-legales">Mentions légales</Link>
        {" · "}
        <Link className="underline underline-offset-4" to="/cgv">Conditions générales de vente</Link>
        {" · "}
        <Link className="underline underline-offset-4" to="/confidentialite">Politique de confidentialité</Link>
      </nav>
    </article>
  </PageShell>
);

const mentions: Section[] = [
  {
    title: "Éditeur du site",
    blocks: [
      `Le site skinview.fr est édité par ${EDITOR}.`,
      [
        "SIREN : 821 057 601 — SIRET : 821 057 601 00022",
        `Adresse : ${ADDRESS}`,
        "Téléphone : 06 52 14 47 62",
        "E-mail : contact@skinview.fr",
        "TVA non applicable, article 293 B du Code général des impôts",
      ],
      "Directeur de la publication : Samir Kessai.",
    ],
  },
  {
    title: "Hébergement",
    blocks: [[
      "Site internet : GitHub Pages, service de GitHub, Inc., 88 Colin P. Kelly Jr. Street, San Francisco, CA 94107, États-Unis.",
      "Serveur d'analyse : Railway Corporation, San Francisco, États-Unis (railway.com).",
    ]],
  },
  {
    title: "Propriété intellectuelle",
    blocks: [
      "Les textes, visuels, logos, rapports et la méthode SkinView sont protégés. Toute reproduction ou réutilisation, totale ou partielle, sans autorisation écrite est interdite. Le rapport remis à une cliente est réservé à son usage personnel.",
    ],
  },
  {
    title: "Nature du service",
    blocks: [
      "SkinView propose un conseil cosmétique personnalisé. Ce n'est pas un avis médical et il ne remplace pas la consultation d'un dermatologue ou d'un professionnel de santé. SkinView ne vend aucun produit cosmétique.",
    ],
  },
  { title: "Données personnelles", blocks: ["Voir la politique de confidentialité. Contact : contact@skinview.fr."] },
  { title: "Médiation de la consommation", blocks: [MEDIATOR] },
];

const cgv: Section[] = [
  {
    title: "1. Qui sommes-nous",
    blocks: [
      `Le service SkinView est fourni par ${EDITOR}, SIRET 821 057 601 00022, ${ADDRESS}. Contact : contact@skinview.fr — 06 52 14 47 62. TVA non applicable, article 293 B du CGI.`,
    ],
  },
  {
    title: "2. Champ d'application",
    blocks: [
      "Les présentes conditions s'appliquent à toute commande passée sur skinview.fr par une personne physique majeure (18 ans ou plus) agissant à des fins personnelles. Vous devez les accepter, par une case à cocher, avant de passer commande. Elles restent consultables à tout moment sur cette page.",
    ],
  },
  {
    title: "3. Le service",
    blocks: [
      "SkinView crée une routine de soins personnalisée. À partir de 2 photos de votre visage et d'un questionnaire, votre peau est analysée selon 26 critères. SkinView sélectionne ensuite, parmi plusieurs marques, des produits adaptés à votre profil et vous remet un rapport détaillé qui explique ces recommandations. Chaque rapport est vérifié par l'équipe SkinView avant envoi.",
      [
        "Analyse SkinView : une analyse complète et son rapport.",
        "SkinView Suivi : l'analyse complète, puis un second bilan dans les 6 mois suivant la livraison du premier rapport, avec un comparatif et une routine réadaptée. Le second bilan se demande à contact@skinview.fr ; sans demande dans ce délai, il est perdu.",
      ],
      "SkinView ne vend aucun produit cosmétique et ne perçoit aucune commission des marques recommandées. Vous restez libre d'acheter, ou non, les produits recommandés, auprès du vendeur de votre choix.",
    ],
  },
  {
    title: "4. Nature du conseil",
    blocks: [
      "SkinView est un conseil beauté, pas un avis médical. Le service ne pose aucun diagnostic médical et ne remplace pas la consultation d'un dermatologue ou d'un professionnel de santé. En cas d'affection de la peau, de traitement en cours, de grossesse ou d'allaitement, ou de réaction inhabituelle, demandez l'avis d'un professionnel de santé avant de suivre une recommandation. Les effets décrits dans le rapport sont des objectifs, pas des résultats garantis : chaque peau réagit différemment.",
    ],
  },
  {
    title: "5. Prix",
    blocks: [
      "Les prix sont indiqués en euros, toutes taxes comprises (TVA non applicable, article 293 B du CGI).",
      ["Analyse SkinView : 39 €", "SkinView Suivi : 59 €"],
      "Le prix applicable est celui affiché au moment de la validation de la commande.",
      "Des codes promotionnels peuvent être proposés ponctuellement, pour une durée et dans des conditions précisées lors de leur diffusion. Ils se saisissent lors de la commande. Un seul code par commande ; les codes ne se cumulent pas entre eux.",
    ],
  },
  {
    title: "6. Commande",
    blocks: [
      [
        "Vous répondez au questionnaire et envoyez vos 2 photos, après avoir consenti à leur traitement.",
        "Les photos sont vérifiées avant le paiement. Si elles ne permettent pas l'analyse, d'autres photos vous sont demandées. Une fois le paiement effectué, aucune photo ne vous est redemandée.",
        "Un récapitulatif vous est présenté (offre, prix total, délai) ; vous pouvez corriger vos choix avant de valider.",
        "Vous acceptez les présentes conditions et demandez l'exécution immédiate du service (article 9).",
        "Vous validez en cliquant sur le bouton de commande avec obligation de paiement, puis vous payez.",
      ],
      "La commande est définitive à la confirmation du paiement. Vous recevez ensuite par e-mail une confirmation reprenant les éléments essentiels de votre commande, un lien vers les présentes conditions et votre accord à l'exécution immédiate.",
    ],
  },
  {
    title: "7. Paiement",
    blocks: [
      "Le paiement se fait par carte bancaire au moment de la commande, via le prestataire de paiement sécurisé Stripe. SkinView n'a jamais accès à vos coordonnées bancaires. Un reçu vous est envoyé par e-mail.",
    ],
  },
  {
    title: "8. Délai et livraison du rapport",
    blocks: [
      "L'analyse démarre dès la confirmation du paiement. Votre rapport vous est envoyé par e-mail dans un délai de 24 heures ouvrées (du lundi au vendredi, hors jours fériés, dont le 25 décembre et le 1er janvier). L'e-mail contient un lien vers votre rapport, accessible et téléchargeable pendant 30 jours. Pensez à le télécharger : passé ce délai, il est supprimé de nos serveurs.",
      "Si vous n'avez rien reçu sous 24 heures ouvrées, vérifiez vos courriers indésirables, puis écrivez à contact@skinview.fr.",
    ],
  },
  {
    title: "9. Droit de rétractation",
    blocks: [
      "Pour un achat à distance, vous disposez en principe d'un délai de 14 jours à compter de la commande pour vous rétracter, sans avoir à vous justifier.",
      "Le service SkinView démarre toutefois dès le paiement et votre rapport est livré en quelques heures. Avant de payer, vous demandez donc expressément l'exécution immédiate du service et reconnaissez perdre votre droit de rétractation une fois le rapport livré, conformément à l'article L221-28 1° du Code de la consommation. Une case à cocher obligatoire recueille ces deux accords.",
      [
        "Avant la livraison du rapport, vous pouvez vous rétracter : vous êtes remboursée, déduction faite, le cas échéant, du montant correspondant au service déjà fourni, proportionnellement au prix total (article L221-25 du Code de la consommation).",
        "Offre Suivi : le second bilan n'étant pas encore exécuté, vous pouvez vous rétracter pour cette partie dans les 14 jours suivant la commande, tant qu'il n'a pas été réalisé. Vous êtes alors remboursée de la différence entre le prix du Suivi et celui de l'Analyse seule appliqués à votre commande.",
      ],
      "Pour exercer ce droit, adressez une déclaration claire à contact@skinview.fr, ou utilisez le formulaire figurant en fin de page. Le remboursement intervient dans les 14 jours suivant votre demande, par le même moyen de paiement.",
    ],
  },
  {
    title: "10. Carte cadeau",
    blocks: [[
      "La carte cadeau permet d'offrir une Analyse SkinView ou un SkinView Suivi. Elle s'achète sur skinview.fr, au prix en vigueur au jour de l'achat, et donne droit à la prestation choisie même si son prix a changé au moment de l'utilisation.",
      "Elle est envoyée par e-mail à l'acheteuse, sous la forme d'un code à usage unique, valable uniquement pour l'offre achetée (Analyse SkinView ou SkinView Suivi). Le code se saisit dans le champ « Code promo » au moment de la commande.",
      "Elle est valable 6 mois à compter de la date d'achat. Passé ce délai, elle ne peut plus être utilisée.",
      "Elle peut être offerte à la personne de votre choix. La bénéficiaire doit avoir 18 ans ou plus ; en utilisant le code, elle accepte les présentes conditions et donne les consentements prévus pour ses photos.",
      "L'acheteuse peut se rétracter dans les 14 jours suivant l'achat, tant que le code n'a pas été utilisé ; elle est alors remboursée intégralement. Au-delà, la carte n'est ni remboursable ni échangeable contre de l'argent.",
      "Un code perdu peut être renvoyé à l'acheteuse sur simple demande à contact@skinview.fr.",
    ]],
  },
  {
    title: "11. Garantie légale de conformité",
    blocks: [
      "SkinView est tenu de vous fournir un service conforme à ce qui a été convenu. Vous bénéficiez de la garantie légale de conformité des contenus et services numériques (articles L224-25-12 et suivants du Code de la consommation) : pendant 2 ans à compter de la fourniture, vous pouvez obtenir la mise en conformité du service, ou à défaut une réduction du prix ou la résolution du contrat.",
      "Concrètement, si un incident technique empêche l'analyse après le paiement, SkinView la relance sans frais. Si le rapport ne peut pas vous être livré dans un délai de 5 jours ouvrés après le paiement, vous êtes remboursée intégralement.",
    ],
  },
  {
    title: "12. Responsabilité",
    blocks: [
      "Les recommandations reposent sur vos photos et sur vos réponses au questionnaire : des réponses inexactes ou incomplètes peuvent les fausser. Avant d'utiliser un nouveau produit, faites un test de tolérance et respectez le mode d'emploi du fabricant. SkinView n'est responsable ni de la composition, ni de la disponibilité, ni du prix des produits fabriqués ou vendus par des tiers. Cette clause ne limite en rien la responsabilité de SkinView en cas de manquement à ses propres obligations, ni vos droits légaux.",
    ],
  },
  { title: "13. Données personnelles", blocks: ["Le traitement de vos données, y compris vos photos, est décrit dans la politique de confidentialité."] },
  {
    title: "14. Réclamations et médiation",
    blocks: ["Pour toute réclamation : contact@skinview.fr. Nous vous répondons sous 7 jours.", MEDIATOR],
  },
  {
    title: "15. Droit applicable",
    blocks: [
      "Les présentes conditions sont soumises au droit français. À défaut d'accord amiable, vous pouvez saisir, à votre choix, la juridiction du lieu où vous demeuriez au moment de la commande ou toute autre juridiction compétente selon la loi.",
    ],
  },
  {
    title: "Annexe — Formulaire de rétractation",
    blocks: [
      "À compléter et renvoyer uniquement si vous souhaitez vous rétracter.",
      `À l'attention de SkinView — Samir Kessai EI, ${ADDRESS} — contact@skinview.fr : je vous notifie par la présente ma rétractation du contrat portant sur la prestation de services ci-dessous.`,
      ["Commandée le :", "Offre (Analyse, Suivi ou carte cadeau) :", "Nom :", "Adresse :", "Signature (uniquement en cas d'envoi sur papier) :", "Date :"],
    ],
  },
];

const privacy: Section[] = [
  {
    title: "1. Responsable du traitement",
    blocks: [`${EDITOR}, ${ADDRESS}. Contact pour toute question sur vos données : contact@skinview.fr.`],
  },
  {
    title: "2. Les données traitées et pourquoi",
    blocks: [
      [
        "E-mail et prénom : vous livrer votre rapport et répondre à vos demandes (exécution du contrat).",
        "Réponses au questionnaire (habitudes, préoccupations, produits utilisés) : personnaliser votre analyse et votre routine (exécution du contrat).",
        "Informations liées à votre santé que vous choisissez d'indiquer (sensibilités, allergies, grossesse, traitement) : écarter les recommandations inadaptées (consentement explicite).",
        "Deux photos de votre visage et les résultats de leur analyse : analyser votre peau selon 26 critères (consentement explicite).",
        "Données de paiement (montant, statut ; jamais votre carte) : encaisser la commande et tenir la comptabilité (contrat et obligation légale).",
        "Statistiques de visite anonymes, sans cookie : mesurer la fréquentation du site (intérêt légitime).",
      ],
      "Vos photos et les informations sur votre peau peuvent révéler des éléments liés à votre santé (imperfections, rougeurs…). C'est pourquoi votre accord exprès est demandé, par une case à cocher, avant l'envoi des photos. Vous pouvez le retirer à tout moment ; sans lui, l'analyse n'est pas possible. Vos photos ne sont jamais utilisées pour vous identifier.",
    ],
  },
  {
    title: "3. Vos photos",
    blocks: [
      "Vos photos servent uniquement à analyser votre peau. Elles ne sont jamais publiées, vendues, partagées à des fins commerciales, ni utilisées pour entraîner un outil.",
      [
        "Elles sont transmises à notre prestataire d'analyse d'image, qui en tire les mesures de votre peau puis les supprime une fois l'analyse terminée.",
        "Nos autres prestataires (rédaction du rapport, e-mails, paiement) ne reçoivent jamais vos photos.",
        "Chez SkinView, elles sont conservées 30 jours au plus, uniquement pour pouvoir répondre en cas de souci sur votre rapport, puis supprimées automatiquement.",
      ],
      "Chaque rapport est vérifié par l'équipe SkinView avant envoi. Aucune décision produisant des effets juridiques n'est prise automatiquement à votre sujet.",
    ],
  },
  {
    title: "4. Destinataires",
    blocks: [
      "Seule l'équipe SkinView accède à vos données, ainsi que nos prestataires techniques, pour la stricte exécution de leur mission :",
      [
        "Prestataire d'analyse d'image (hors Union européenne) : seul à recevoir vos photos.",
        "Prestataire de rédaction automatisée (États-Unis) : prépare le rapport à partir des résultats d'analyse et de vos réponses, sans photo.",
        "Railway (États-Unis) : hébergement du serveur.",
        "GitHub (États-Unis) : hébergement du site.",
        "Brevo (France) : envoi des e-mails.",
        "Stripe (Irlande, États-Unis) : paiement. Stripe traite aussi certaines données pour son propre compte, notamment contre la fraude.",
        "OVH (France) : messagerie contact@skinview.fr.",
      ],
      "Les transferts hors de l'Union européenne sont encadrés par les garanties prévues par le RGPD (décision d'adéquation ou clauses contractuelles types de la Commission européenne). Vous pouvez en obtenir une copie sur demande à contact@skinview.fr. Vos données ne sont jamais vendues ni louées, et aucune newsletter ou publicité ne vous est envoyée par e-mail.",
    ],
  },
  {
    title: "5. Durées de conservation",
    blocks: [[
      "Photos : 30 jours au plus, puis suppression automatique.",
      "Rapport, réponses au questionnaire et résultats d'analyse (offre Analyse) : 30 jours après l'envoi du rapport, plus 7 jours de sécurité, puis suppression.",
      "Mêmes données (offre Suivi) : jusqu'au second bilan, et au plus 7 mois après la première analyse.",
      "Données de commande et de paiement : 10 ans (obligation comptable).",
      "Échanges avec le service client : le temps de traiter votre demande, puis 1 an.",
    ]],
  },
  {
    title: "6. Vos droits",
    blocks: [
      "Vous pouvez à tout moment demander l'accès à vos données, leur rectification, leur effacement, leur portabilité ou la limitation de leur traitement, vous opposer à un traitement, retirer votre consentement et définir des directives sur le sort de vos données après votre décès. Écrivez à contact@skinview.fr ; nous répondons sous un mois au plus. Si vous estimez que vos droits ne sont pas respectés, vous pouvez adresser une réclamation à la CNIL (cnil.fr).",
    ],
  },
  { title: "7. Mineurs", blocks: ["Le service est réservé aux personnes de 18 ans et plus. Nous ne collectons pas sciemment de données concernant des mineurs."] },
  {
    title: "8. Cookies",
    blocks: ["Le site n'utilise ni cookie publicitaire ni traceur de réseaux sociaux. La mesure d'audience se fait sans cookie et de façon anonyme."],
  },
  {
    title: "9. Sécurité et mises à jour",
    blocks: [
      "Les échanges avec le site sont chiffrés (HTTPS). L'accès aux données est limité à l'équipe SkinView et protégé par des identifiants personnels. Cette politique peut évoluer, notamment en cas de changement de prestataire ; la date de mise à jour figure en haut de cette page.",
    ],
  },
];

export const MentionsLegales = () => (
  <LegalLayout title="Mentions légales" description="Mentions légales du site skinview.fr." sections={mentions} />
);

export const Cgv = () => (
  <LegalLayout
    title="Conditions générales de vente"
    description="Conditions générales de vente du service SkinView : offres, prix, commande, rétractation, carte cadeau."
    sections={cgv}
  />
);

export const Confidentialite = () => (
  <LegalLayout
    title="Politique de confidentialité"
    description="Comment SkinView traite vos données et vos photos."
    intro={<p>Vos photos servent uniquement à analyser votre peau. Chez SkinView, elles sont supprimées automatiquement au bout de 30 jours au plus.</p>}
    sections={privacy}
  />
);
