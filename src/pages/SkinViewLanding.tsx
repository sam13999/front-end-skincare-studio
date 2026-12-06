import { useEffect, useRef, useState } from "react";
import {
  Camera,
  Check,
  FileText,
  Leaf,
  Menu,
  Search,
  Scale,
  X,
  Gift,
} from "lucide-react";
import { Link } from "react-router-dom";
import { useDiagnostic, useStartLabels } from "@/context/DiagnosticContext";
import logo from "@/assets/landing/logo.png";
import heroImage from "@/assets/landing/hero.jpg";
import stepFace from "@/assets/landing/step-face.jpg";
import skinDetail from "@/assets/landing/skin-detail.jpg";
import report01 from "@/assets/landing/rapport/01-cover.jpg";
import report02 from "@/assets/landing/rapport/02-glance.jpg";
import report03 from "@/assets/landing/rapport/03-profile.jpg";
import report04 from "@/assets/landing/rapport/04-priorities.jpg";
import report05 from "@/assets/landing/rapport/05-goals.jpg";
import report06 from "@/assets/landing/rapport/06-why.jpg";
import report07 from "@/assets/landing/rapport/07-routine.jpg";
import report08 from "@/assets/landing/rapport/08-products-matin-1.jpg";
import report09 from "@/assets/landing/rapport/09-actives.jpg";
import report10 from "@/assets/landing/rapport/10-closing.jpg";
import "./SkinViewLanding.css";

const reportScreens = [
  { image: report01, title: "Votre rapport", text: "Un rapport à votre nom, pensé pour se lire sur téléphone." },
  { image: report02, title: "Votre peau", text: "Votre type de peau et ce que montrent vos photos, zone par zone." },
  { image: report03, title: "Votre profil", text: "Ce qu’il faut retenir de votre peau, expliqué simplement." },
  { image: report04, title: "À prioriser", text: "Les bons réflexes, et ce qu’il vaut mieux éviter pour votre peau." },
  { image: report05, title: "Vos objectifs", text: "Vos objectifs, avec des repères pour suivre vos progrès." },
  { image: report06, title: "La stratégie", text: "La logique de votre routine, et ce qui a été volontairement écarté." },
  { image: report07, title: "Votre routine", text: "Matin et soir, avec la fréquence de chaque soin." },
  { image: report08, title: "Vos produits", text: "Pour chaque produit : pourquoi ce choix et comment l’appliquer." },
  { image: report09, title: "Les actifs", text: "Les ingrédients retenus et leur rôle dans votre routine." },
  { image: report10, title: "Merci", text: "Votre rapport complet, à garder et à relire quand vous voulez." },
];
const SCREEN_DURATION = 6500;

const perks = [
  {
    id: "multimarque",
    label: "Multimarque",
    title: "Des soins de toutes les marques",
    text: "SkinView ne vend aucun produit. Les soins sont choisis parmi de nombreuses marques, uniquement pour leur intérêt dans votre routine.",
  },
  {
    id: "personnalise",
    label: "Personnalisé",
    title: "Votre peau avant les tendances",
    text: "Votre routine part de vos photos, de vos réponses et de vos objectifs. Chaque produit doit mériter sa place : aucune étape n’est ajoutée pour faire nombre.",
  },
  {
    id: "independant",
    label: "Indépendant",
    title: "Le conseil avant le produit",
    text: "Pas de gamme maison ni de marque partenaire à pousser. Vous payez pour l’analyse et le conseil, pas pour être dirigé vers un catalogue.",
  },
] as const;

const faq = [
  ["Pourquoi payer alors que certains diagnostics de peau sont gratuits ?", ["Quand celui qui vous conseille vous vend aussi les produits, il vend autant qu’il conseille.", "SkinView ne vend aucun produit. Vous payez pour l’analyse, la stratégie et la sélection, pas pour être dirigé vers une gamme maison."]],
  ["Puis-je offrir SkinView ?", ["Oui, avec la carte cadeau : choisissez l’Analyse (39 €) ou le Suivi (59 €), payez en ligne et recevez aussitôt un code cadeau par e-mail.", "Vous le transmettez à la personne de votre choix. Elle le saisit au moment de sa commande et son analyse est entièrement offerte. Le code est valable 6 mois."]],
  ["SkinView vend-il les produits recommandés ?", ["Non. Et c’est volontaire.", "Un bon conseil ne commence pas par un catalogue. Il commence par votre peau.", "Nos recommandations sont multimarques et chaque produit doit avoir une fonction précise dans votre routine."]],
  ["Pourquoi l’analyse coûte-t-elle 39 € ?", ["Parce que vous ne recevez pas simplement un résultat ou une liste de produits.", "SkinView vous donne vos priorités, une stratégie expliquée, une routine complète, les fréquences d’utilisation et les produits retenus.", "Le but n’est pas de vous faire acheter plus. C’est de vous éviter d’acheter au hasard."]],
  ["Quelle différence entre l’analyse à 39 € et le suivi à 59 € ?", ["L’analyse à 39 € construit votre stratégie et votre routine actuelles.", "Le suivi à 59 € ajoute une nouvelle analyse dans les 6 mois, avec comparaison avant / après, observation des évolutions et adaptation de votre routine à la peau que vous avez à ce moment-là."]],
  ["Allez-vous me recommander beaucoup de produits ?", ["Non.", "Une routine n’est pas meilleure parce qu’elle est plus longue.", "Chaque produit doit mériter sa place."]],
  ["Pourquoi demander des photos et un questionnaire ?", ["Parce que vos photos montrent certaines choses et que vos habitudes, vos objectifs et votre ressenti en racontent d’autres.", "SkinView utilise les deux pour construire une recommandation réellement personnalisée."]],
  ["Et si quelque chose n’est pas clair sur mes photos ?", ["Nous ne forçons pas les conclusions.", "Ce qui n’est pas suffisamment visible n’est pas présenté comme une certitude."]],
  ["SkinView remplace-t-il un dermatologue ?", ["Non.", "SkinView fournit des recommandations cosmétiques personnalisées. Il ne pose pas de diagnostic médical et ne remplace pas un professionnel de santé."]],
  ["Mes données sont-elles confidentielles ?", ["Oui. Vos photos servent uniquement à votre analyse.", "Nous en gardons seulement une miniature pendant 1 mois, pour pouvoir vous répondre en cas de souci, puis elle est supprimée. Elles ne sont utilisées pour rien d’autre et ne sont pas conservées sans raison."]],
  ["Combien de temps faut-il pour recevoir mon rapport ?", ["24 h ouvrées au maximum, souvent moins.", "Votre rapport vous est envoyé par e-mail."]],
  ["Que vais-je recevoir à la fin ?", ["Un rapport complet : vos priorités, une stratégie expliquée, une routine complète, les fréquences d’utilisation et les produits retenus."]],
  ["Puis-je refaire une analyse plus tard ?", ["Oui. L’offre SkinView Suivi inclut une nouvelle analyse dans les 6 mois, à partir de nouvelles photos, avec un comparatif avant / après et une routine réadaptée."]],
] as const;

function Cta({ children, onClick }: { children: React.ReactNode; onClick: () => void }) {
  return <button type="button" className="sv-btn" onClick={onClick}>{children}<span aria-hidden="true">→</span></button>;
}

function Header({ onStart }: { onStart: () => void }) {
  const labels = useStartLabels();
  const [open, setOpen] = useState(false);
  const links = [["fonctionnement", "Comment ça marche"], ["rapport", "Le rapport"], ["tarifs", "Tarifs"], ["faq", "FAQ"]];
  const go = (id: string) => {
    setOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <header className="sv-header">
      <button type="button" className="sv-brand" onClick={() => go("top")} aria-label="SkinView, accueil">
        <img src={logo} alt="SkinView" />
        <small>Créateur de routine sur mesure</small>
      </button>
      <Link to="/carte-cadeau" className="sv-header-gift" aria-label="Offrir SkinView en carte cadeau"><Gift aria-hidden="true" /><span>Offrir</span></Link>
      <button type="button" className="sv-burger" onClick={() => setOpen((value) => !value)} aria-label={open ? "Fermer le menu" : "Ouvrir le menu"} aria-expanded={open}>
        {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
      </button>
      {open && <nav className="sv-menu">{links.map(([id, label]) => <button type="button" key={id} onClick={() => go(id)}>{label}</button>)}<Link to="/carte-cadeau" onClick={() => setOpen(false)}>Offrir SkinView</Link><Link to="/notre-histoire" onClick={() => setOpen(false)}>Notre histoire</Link><Cta onClick={onStart}>{labels.start}</Cta></nav>}
    </header>
  );
}

const analysisParams = ["Type de peau", "Pores", "Sensibilité", "Ridules sous les yeux", "Pattes-d’oie", "Poches", "Rides du front", "Rides intersourcilières", "Rougeurs", "Taches", "Imperfections", "Grains de beauté", "Pores des joues", "Pores du front", "Pores du menton", "Pores du nez", "Points noirs", "Teint", "Âge cutané", "Cernes", "Paupière gauche", "Paupière droite", "Sillons nasogéniens", "Comédons fermés", "Pores joue gauche", "Pores joue droite"];
// Positions des zones sur la photo, en % de l’image (1000 × 1500), relevées sur une grille.
const HERO_IMAGE = { width: 1000, height: 1500, focusY: 0.4 };
const analysisSpots = [
  { x: 13, y: 13, label: "Taches de rousseur", value: "Intensité 64 %", side: "r" },
  { x: 80, y: 19, label: "Pores du front", value: "Intensité 38 %", side: "l" },
  { x: 29, y: 46, label: "Ridules", value: "Intensité 22 %", side: "r" },
  { x: 76, y: 53, label: "Cernes", value: "Intensité 46 %", side: "l" },
  { x: 27, y: 61, label: "Taches", value: "Intensité 41 %", side: "r" },
  { x: 85, y: 64, label: "Pores des joues", value: "Intensité 57 %", side: "l" },
  { x: 18, y: 77, label: "Teint", value: "Clair, uniforme", side: "r" },
  { x: 92, y: 72, label: "Brillance", value: "Intensité 33 %", side: "l" },
];
const CYCLE = 160;

function HeroAnalysis() {
  const [tick, setTick] = useState(95);
  const [box, setBox] = useState({ width: 390, height: 580 });
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return undefined;
    const measure = () => { if (element.clientWidth && element.clientHeight) setBox({ width: element.clientWidth, height: element.clientHeight }); };
    measure();
    if (!("ResizeObserver" in window)) return undefined;
    const resize = new ResizeObserver(measure);
    resize.observe(element);
    return () => resize.disconnect();
  }, []);

  useEffect(() => {
    const element = ref.current;
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return undefined;
    let timer: number | undefined;
    let running = false;
    const play = () => { if (running) return; running = true; setTick(0); timer = window.setInterval(() => setTick((value) => (value + 1) % CYCLE), 100); };
    const stop = () => { running = false; window.clearInterval(timer); setTick(95); };
    if (!element || !("IntersectionObserver" in window)) { play(); return () => stop(); }
    const observer = new IntersectionObserver(([entry]) => (entry.isIntersecting ? play() : stop()), { threshold: 0.25 });
    observer.observe(element);
    return () => { observer.disconnect(); stop(); };
  }, []);

  const progress = Math.max(0, Math.min(1, (tick - 10) / 70));
  const count = Math.round(26 * progress);
  const ticker = count === 0 ? "Lecture des deux peaux…" : count < 26 ? `${count % 2 ? "Peau 1" : "Peau 2"} · ${analysisParams[count - 1]}` : "Deux analyses · deux routines";

  return <div className="sv-analysis" ref={ref}>
    <div className="sv-analysis-zoom">
      <img src={heroImage} alt="Deux visages en gros plan, une peau claire à taches de rousseur et une peau foncée, analysés point par point" />
      <span className="sv-analysis-scan" style={{ top: `${Math.min(100, (tick / 12) * 100)}%`, opacity: tick < 13 ? 1 : 0 }} aria-hidden="true" />
      {analysisSpots.map((spot, index) => {
        // Même calcul que object-fit: cover, pour que chaque point tombe sur la bonne zone quelle que soit la taille de l’écran.
        const scale = Math.max(box.width / HERO_IMAGE.width, box.height / HERO_IMAGE.height);
        const shownWidth = HERO_IMAGE.width * scale, shownHeight = HERO_IMAGE.height * scale;
        const left = (spot.x / 100) * shownWidth - (shownWidth - box.width) / 2;
        const top = (spot.y / 100) * shownHeight - (shownHeight - box.height) * HERO_IMAGE.focusY;
        if (top < 44 || top > box.height - 112 || left < 8 || left > box.width - 8) return null;
        const on = tick >= 10 + index * 6 && tick < 128;
        return <span key={spot.label} className={`sv-tag sv-tag-${spot.side}${on ? " is-on" : ""}`} style={{ left: `${left.toFixed(0)}px`, top: `${top.toFixed(0)}px` }} aria-hidden="true">
          <span className="sv-tag-box"><b>{spot.label}</b><small>{spot.value}</small></span>
        </span>;
      })}
    </div>
    <p className="sv-analysis-chip">Exemple d’analyse</p>
    <div className="sv-analysis-count">
      <span className="sv-ring">
        <svg viewBox="0 0 72 72" aria-hidden="true"><circle cx="36" cy="36" r="33" className="sv-ring-dots" /><circle cx="36" cy="36" r="33" pathLength="100" className="sv-ring-fill" style={{ strokeDasharray: `${(progress * 100).toFixed(1)} 100` }} /></svg>
        <b>{count}</b>
      </span>
      <span><strong>Caractéristiques analysées, pour chaque peau</strong><small>{ticker}</small></span>
    </div>
  </div>;
}

function AnalysisBand() {
  const half = Math.ceil(analysisParams.length / 2);
  const rows = [analysisParams.slice(0, half), analysisParams.slice(half)];
  return <section className="sv-band" aria-label="Ce que l’analyse regarde">
    <p>Ce que l’analyse regarde, <em>zone par zone</em></p>
    <ul className="sv-visually-hidden">{analysisParams.map((item) => <li key={item}>{item}</li>)}</ul>
    {rows.map((row, index) => <div className={`sv-band-row${index ? " is-reverse" : ""}`} key={index} aria-hidden="true">{[...row, ...row].map((item, position) => <span key={`${item}-${position}`}>{item}</span>)}</div>)}
  </section>;
}

function StickyCta({ onStart }: { onStart: () => void }) {
  const labels = useStartLabels();
  const [hidden, setHidden] = useState(false);

  useEffect(() => {
    const zones = Array.from(document.querySelectorAll("[data-cta-zone]"));
    if (!zones.length || !("IntersectionObserver" in window)) return undefined;
    const visible = new Set<Element>();
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => (entry.isIntersecting ? visible.add(entry.target) : visible.delete(entry.target)));
      setHidden(visible.size > 0);
    }, { rootMargin: "0px 0px -90px 0px", threshold: 0 });
    zones.forEach((zone) => observer.observe(zone));
    return () => observer.disconnect();
  }, []);

  return <div className={`sv-sticky${hidden ? " is-hidden" : ""}`} aria-hidden={hidden}>
    <button type="button" className="sv-btn" onClick={onStart} tabIndex={hidden ? -1 : 0}>{labels.start}<span aria-hidden="true">→</span></button>
    <p>et recevoir ma routine skincare sur mesure · dès 39&nbsp;€</p>
  </div>;
}

function ReportPhone() {
  const [current, setCurrent] = useState(0);
  const [lightbox, setLightbox] = useState<number | null>(null);
  const [visible, setVisible] = useState(false);
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);
  const phoneRef = useRef<HTMLButtonElement>(null);
  const navRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setReduced(window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ?? false);
    reportScreens.forEach(({ image }) => { const preload = new Image(); preload.src = image; });
  }, []);

  useEffect(() => {
    const element = phoneRef.current;
    if (!element || !("IntersectionObserver" in window)) { setVisible(true); return undefined; }
    const observer = new IntersectionObserver(([entry]) => setVisible(entry.isIntersecting), { threshold: 0.35 });
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!visible || paused || reduced) return undefined;
    const timer = window.setTimeout(() => setCurrent((value) => (value + 1) % reportScreens.length), SCREEN_DURATION);
    return () => window.clearTimeout(timer);
  }, [current, paused, reduced, visible]);

  useEffect(() => {
    const chip = navRef.current?.children[current] as HTMLElement | undefined;
    const nav = navRef.current;
    if (chip && nav && typeof nav.scrollTo === "function") nav.scrollTo({ left: chip.offsetLeft - nav.clientWidth / 2 + chip.clientWidth / 2, behavior: "smooth" });
  }, [current]);

  useEffect(() => {
    if (lightbox === null) return undefined;
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") setLightbox(null); };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    window.setTimeout(() => document.getElementById(`sv-screen-${lightbox}`)?.scrollIntoView({ block: "start" }), 0);
    return () => { document.body.style.overflow = ""; window.removeEventListener("keydown", onKey); };
  }, [lightbox]);

  const screen = reportScreens[current];
  const choose = (index: number) => { setPaused(true); setCurrent(index); };

  return <>
    <div className={`sv-phone-stage${visible && !reduced ? " is-playing" : ""}`}>
      <button type="button" className="sv-phone" ref={phoneRef} onClick={() => { setPaused(true); setLightbox(current); }} aria-label={`Agrandir l’écran « ${screen.title} »`}>
        
        <span className="sv-phone-screen">
          <img key={current} src={screen.image} alt={`Rapport SkinView, écran « ${screen.title} »`} style={{ animationDuration: `${SCREEN_DURATION}ms` }} />
        </span>
      </button>
      <span className="sv-phone-shadow" aria-hidden="true" />
    </div>
    <div className="sv-phone-caption" aria-live="polite"><span>{String(current + 1).padStart(2, "0")} / {reportScreens.length}</span><h3>{screen.title}</h3><p>{screen.text}</p></div>
    <div className={`sv-chips${paused ? " is-paused" : ""}`} ref={navRef} role="tablist" aria-label="Écrans du rapport">
      {reportScreens.map((item, index) => <button type="button" role="tab" key={item.title} aria-selected={index === current} onClick={() => choose(index)}>{item.title}{index === current && !paused && !reduced && <i style={{ animationDuration: `${SCREEN_DURATION}ms` }} />}</button>)}
    </div>
    <button type="button" className="sv-btn" onClick={() => { setPaused(true); setLightbox(0); }}>Voir le rapport complet <span aria-hidden="true">→</span></button>
    <p className="sv-note">Rapport réel, anonymisé : prénom modifié, photos de peau remplacées et noms des produits floutés.</p>
    {lightbox !== null && <div className="sv-lightbox" role="dialog" aria-modal="true" aria-label="Rapport complet"><div className="sv-lightbox-bar"><span>Exemple de rapport</span><button type="button" onClick={() => setLightbox(null)} aria-label="Fermer">✕</button></div><div className="sv-lightbox-scroll">{reportScreens.map((item, index) => <img key={item.title} id={`sv-screen-${index}`} src={item.image} alt={`Rapport SkinView, écran « ${item.title} »`} loading="lazy" />)}</div></div>}
  </>;
}

function Perks() {
  const [openId, setOpenId] = useState<string | null>(null);
  const active = perks.find((perk) => perk.id === openId);
  const icons: Record<string, React.ReactNode> = {
    multimarque: <span aria-hidden="true">▦</span>,
    personnalise: <Leaf aria-hidden="true" />,
    independant: <Scale aria-hidden="true" />,
  };
  return <div className="sv-perks-wrap">
    <ul className="sv-perks">
      {perks.map((perk) => <li key={perk.id}><button type="button" aria-expanded={openId === perk.id} aria-controls="sv-perk-panel" onClick={() => setOpenId((value) => (value === perk.id ? null : perk.id))}><i>{icons[perk.id]}</i>{perk.label}</button></li>)}
    </ul>
    {active ? <div className="sv-perk-panel" id="sv-perk-panel" role="region" aria-label={active.label} key={active.id}><h3>{active.title}</h3><p>{active.text}</p></div> : <p className="sv-perk-hint">Touchez une pastille pour en savoir plus.</p>}
  </div>;
}

export default function SkinViewLanding() {
  const { open } = useDiagnostic();
  const labels = useStartLabels();
  const start = () => open("analyse");
  const startSuivi = () => open("suivi");
  return <div className="sv-page">
    <Header onStart={start} />
    <main>
      <section className="sv-hero" id="top">
        <HeroAnalysis />
        <h1>26 points analysés.<br /><em>Une seule routine&nbsp;: la vôtre.</em></h1>
        <p className="sv-lead">Pores, rougeurs, taches, ridules&nbsp;: votre peau est lue zone par zone, avec un niveau de détail que l’œil seul ne voit pas. De là naît une routine sur mesure, où chaque produit a sa raison d’être.</p>
        <div data-cta-zone><Cta onClick={start}>{labels.start}</Cta><p className="sv-cta-note">{labels.note}</p></div>
        <p className="sv-price-line">À partir de 39&nbsp;€ · aucun produit vendu</p>
        <Link to="/carte-cadeau" className="sv-gift-hero"><Gift aria-hidden="true" />Offrir SkinView à Noël</Link>
        <button type="button" className="sv-link" onClick={() => document.getElementById("rapport")?.scrollIntoView({ behavior: "smooth" })}>Voir un exemple de rapport</button>
        <Perks />
        
      </section>

      <AnalysisBand />

      <section className="sv-section" id="fonctionnement"><h2>Comment ça marche&nbsp;?</h2><p className="sv-lead">Cinq minutes de votre côté. Une analyse complète du nôtre.</p><ol className="sv-steps">
        <li>
          <div className="sv-step-visual" aria-hidden="true"><div className="sv-mini sv-mini-photo"><img src={stepFace} alt="" /><span className="sv-mini-oval" /><span className="sv-mini-top">Vue 3/4</span><span className="sv-mini-check">Lumière et cadrage vérifiés</span></div></div>
          <span className="sv-step-no">1</span><h3>Deux photos, guidées pas à pas</h3><p>Une de face, une de trois quarts. L’appareil vous guide pour la lumière et le cadrage, et chaque photo est vérifiée avant d’aller plus loin.</p>
        </li>
        <li>
          <div className="sv-step-visual" aria-hidden="true"><div className="sv-mini sv-mini-quiz"><span className="sv-mini-progress"><i /></span><b>Comment décririez-vous votre peau au quotidien&nbsp;?</b><span>Elle tiraille souvent et manque de confort</span><span className="is-on">Elle brille surtout sur la zone T</span><span>Elle réagit facilement, avec rougeurs ou picotements</span></div></div>
          <span className="sv-step-no">2</span><h3>Quelques questions sur votre quotidien</h3><p>Votre ressenti, vos habitudes, votre routine actuelle et vos objectifs&nbsp;: tout ce que les photos ne montrent pas.</p>
        </li>
        <li>
          <div className="sv-step-visual" aria-hidden="true"><div className="sv-mini sv-mini-report"><img src={report02} alt="" /></div></div>
          <span className="sv-step-no">3</span><h3>Votre rapport et votre routine sur mesure</h3><p>Votre peau lue sur 26 points, vos priorités, et une routine matin et soir où chaque produit est expliqué. Le tout reçu par e-mail.</p>
        </li>
      </ol><Cta onClick={start}>{labels.start}</Cta><p className="sv-cta-note">{labels.note}</p><Link to="/carte-cadeau" className="sv-link">Ou l’offrir à un proche</Link></section>

      <section className="sv-section sv-report" id="rapport"><h2>Voyez exactement ce que vous recevez</h2><p className="sv-lead">Un vrai rapport SkinView, écran par écran : votre peau, vos priorités, votre stratégie, votre routine et les produits retenus.</p><ReportPhone /><div className="sv-trust sv-report-trust"><Search aria-hidden="true" /><div><h3>Pas de conclusions forcées</h3><p>Si un élément n’est pas suffisamment visible sur vos photos, il n’est pas présenté comme une certitude.</p></div></div></section>

      <section className="sv-section" id="tarifs" data-cta-zone><h2>Choisissez votre analyse SkinView</h2><div className="sv-plans"><article className="sv-plan"><h3>Analyse SkinView</h3><p className="sv-price">39&nbsp;€</p><p className="sv-tagline">Une analyse complète, une fois.</p><ul><li>Analyse personnalisée</li><li>Rapport complet</li><li>Priorités et stratégie</li><li>Routine matin et soir</li><li>Produits recommandés</li><li>Conseils d’utilisation et fréquences</li></ul><Cta onClick={start}>{labels.start}</Cta><Link to="/carte-cadeau?offre=analyse" className="sv-plan-gift"><Gift aria-hidden="true" />Offrir cette analyse</Link></article><article className="sv-plan sv-plan-alt"><span className="sv-badge">LE PLUS COMPLET</span><h3>SkinView Suivi</h3><p className="sv-price">59&nbsp;€</p><p className="sv-tagline">Deux analyses complètes, et la preuve de ce qui a changé.</p><p className="sv-saving">Moins cher que deux analyses séparées (78&nbsp;€), avec en plus le comparatif avant&nbsp;/&nbsp;après.</p><ol className="sv-timeline"><li><b>Aujourd’hui</b><span>Votre analyse complète et votre routine sur mesure.</span></li><li><b>Les mois suivants</b><span>Vous suivez votre routine. Votre peau évolue&nbsp;: saisons, rythme de vie, effet des soins.</span></li><li><b>Dans les 6 mois</b><span>Nouvelles photos, nouvelle analyse et comparatif avant&nbsp;/&nbsp;après, zone par zone.</span></li><li><b>Votre routine réajustée</b><span>On garde ce qui marche, on retire ce qui ne sert plus, on ajuste les fréquences.</span></li></ol><div className="sv-why"><strong>Pourquoi c’est utile</strong><p>La routine idéale pour votre peau d’aujourd’hui ne le sera pas forcément dans 6 mois. Le suivi vous évite de garder des produits dont votre peau n’a plus besoin, et vous montre enfin ce que votre routine a vraiment changé.</p></div><Cta onClick={startSuivi}>{labels.suivi}</Cta><Link to="/carte-cadeau?offre=suivi" className="sv-plan-gift"><Gift aria-hidden="true" />Offrir ce suivi</Link><p className="sv-extra">Seulement 20&nbsp;€ de plus que l’analyse seule.</p></article></div><div className="sv-gift"><p className="sv-gift-kicker">Idée cadeau</p><h3>Offrez SkinView à un proche</h3><p>Une analyse ou un suivi, sous forme de code cadeau reçu par e-mail. Valable 6 mois.</p><Link to="/carte-cadeau" className="sv-btn sv-btn-outline">Offrir une carte cadeau<span aria-hidden="true">→</span></Link></div></section>

      <section className="sv-section sv-faq" id="faq"><h2>Questions fréquentes</h2><div className="sv-faq-list">{faq.map(([question, answers], index) => <details key={question} open={index === 0}><summary>{question}</summary><div className="sv-answer">{answers.map((answer) => <p key={answer} className={answer === "Réponse à compléter." ? "sv-todo" : undefined}>{answer}</p>)}</div></details>)}</div></section>
      <section className="sv-final" data-cta-zone><p>Comprenez votre peau avant votre prochain achat.</p><Cta onClick={start}>{labels.start}</Cta><p className="sv-cta-note">{labels.note}</p></section>
    </main>
    <footer className="sv-footer"><Link to="/notre-histoire">Notre histoire</Link> · <Link to="/carte-cadeau">Carte cadeau</Link> · <Link to="/mentions-legales">Mentions légales</Link> · <Link to="/cgv">CGV</Link> · <Link to="/confidentialite">Confidentialité</Link> · <a href="mailto:contact@skinview.fr">contact@skinview.fr</a><br />SkinView est une aide skincare cosmétique non médicale.<br />Le rapport ne remplace pas l’avis d’un professionnel de santé.</footer>
    <StickyCta onStart={start} />
  </div>;
}
