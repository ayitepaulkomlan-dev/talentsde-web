"use client";
import Link from "next/link";
import { useAuth } from "@/lib/auth";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

const T: Record<string, Record<string, string>> = {
  nav_offres:      { FR: "Offres", DE: "Angebote", EN: "Offers" },
  nav_entreprises: { FR: "Entreprises", DE: "Unternehmen", EN: "Companies" },
  nav_domaines:    { FR: "Domaines", DE: "Bereiche", EN: "Fields" },
  nav_tarifs:      { FR: "Tarifs", DE: "Preise", EN: "Pricing" },
  nav_login:       { FR: "Connexion", DE: "Anmelden", EN: "Login" },
  nav_signup:      { FR: "S'inscrire", DE: "Registrieren", EN: "Sign up" },
  hero_badge:      { FR: "Afrique → Allemagne", DE: "Afrika → Deutschland", EN: "Africa → Germany" },
  hero_title1:     { FR: "Connecter les talents africains", DE: "Afrikanische Talente", EN: "Connecting African talents" },
  hero_title2:     { FR: "à l'Allemagne", DE: "mit Deutschland verbinden", EN: "to Germany" },
  hero_desc:       { FR: "Trouvez une formation ou un emploi en Allemagne dans les secteurs de la santé, technique, IT et gastronomie. Accompagnement complet jusqu'à votre installation.", DE: "Finden Sie eine Ausbildung oder Beschäftigung in Deutschland in den Bereichen Gesundheit, Technik, IT und Gastronomie. Vollständige Begleitung bis zu Ihrer Einrichtung.", EN: "Find training or employment in Germany in healthcare, technical, IT and gastronomy sectors. Complete support until your settlement." },
  btn_candidat:    { FR: "Je suis candidat →", DE: "Ich bin Bewerber →", EN: "I am a candidate →" },
  btn_entreprise:  { FR: "Je suis une entreprise →", DE: "Ich bin ein Unternehmen →", EN: "I am a company →" },
  stat_offres:     { FR: "Offres actives", DE: "Aktive Angebote", EN: "Active offers" },
  stat_candidats:  { FR: "Candidats inscrits", DE: "Registrierte Bewerber", EN: "Registered candidates" },
  stat_entreprises:{ FR: "Entreprises partenaires", DE: "Partnerunternehmen", EN: "Partner companies" },
  stat_pays:       { FR: "Déjà présents", DE: "Bereits vertreten", EN: "Already present" },
  dom_title:       { FR: "Choisissez votre domaine", DE: "Wählen Sie Ihren Bereich", EN: "Choose your field" },
  dom_sub:         { FR: "4 secteurs avec des débouchés en Allemagne", DE: "4 Sektoren mit Möglichkeiten in Deutschland", EN: "4 sectors with opportunities in Germany" },
  dom_sante:       { FR: "Santé", DE: "Gesundheit", EN: "Healthcare" },
  dom_sante_d:     { FR: "Infirmiers, aides-soignants, médecins, kinésithérapeutes, pharmaciens", DE: "Krankenpfleger, Pflegehelfer, Ärzte, Physiotherapeuten, Apotheker", EN: "Nurses, caregivers, doctors, physiotherapists, pharmacists" },
  dom_tech:        { FR: "Technique", DE: "Technik", EN: "Technical" },
  dom_tech_d:      { FR: "Électriciens, mécaniciens, soudeurs, techniciens de maintenance", DE: "Elektriker, Mechaniker, Schweißer, Wartungstechniker", EN: "Electricians, mechanics, welders, maintenance technicians" },
  dom_it:          { FR: "IT", DE: "IT", EN: "IT" },
  dom_it_d:        { FR: "Développeurs, data engineers, administrateurs systèmes, UX designers", DE: "Entwickler, Dateningenieure, Systemadministratoren, UX-Designer", EN: "Developers, data engineers, system admins, UX designers" },
  dom_gastro:      { FR: "Gastronomie", DE: "Gastronomie", EN: "Gastronomy" },
  dom_gastro_d:    { FR: "Cuisiniers, serveurs, pâtissiers, responsables de salle", DE: "Köche, Kellner, Konditoren, Restaurantleiter", EN: "Cooks, waiters, pastry chefs, restaurant managers" },
  dom_offres:      { FR: "offres", DE: "Angebote", EN: "offers" },
  how_title:       { FR: "Comment ça marche ?", DE: "Wie funktioniert es?", EN: "How does it work?" },
  how_sub:         { FR: "Un processus simple de la candidature à l'installation", DE: "Ein einfacher Prozess von der Bewerbung bis zur Einrichtung", EN: "A simple process from application to settlement" },
  how1t:           { FR: "Créez votre profil", DE: "Erstellen Sie Ihr Profil", EN: "Create your profile" },
  how1d:           { FR: "CV, niveau d'allemand, expériences", DE: "Lebenslauf, Deutschniveau, Erfahrungen", EN: "CV, German level, experience" },
  how2t:           { FR: "Postulez aux offres", DE: "Bewerben Sie sich", EN: "Apply to offers" },
  how2d:           { FR: "Parcourez et candidatez en ligne", DE: "Durchsuchen und online bewerben", EN: "Browse and apply online" },
  how3t:           { FR: "Entretien en ligne", DE: "Online-Interview", EN: "Online interview" },
  how3d:           { FR: "Meeting vidéo avec l'entreprise", DE: "Videomeeting mit dem Unternehmen", EN: "Video meeting with the company" },
  how4t:           { FR: "Visa & contrat", DE: "Visum & Vertrag", EN: "Visa & contract" },
  how4d:           { FR: "Suivi démarches ambassade", DE: "Botschaftsverfahren verfolgen", EN: "Embassy process tracking" },
  how5t:           { FR: "Installation", DE: "Einrichtung", EN: "Settlement" },
  how5d:           { FR: "Vol, logement, accueil aéroport", DE: "Flug, Unterkunft, Flughafenempfang", EN: "Flight, housing, airport pickup" },
  pack_title:      { FR: "Packs d'accompagnement candidat", DE: "Begleitpakete für Bewerber", EN: "Candidate support packages" },
  pack_sub:        { FR: "De l'inscription à votre installation en Allemagne", DE: "Von der Registrierung bis zur Einrichtung in Deutschland", EN: "From registration to your settlement in Germany" },
  pack_best:       { FR: "Le plus choisi", DE: "Am beliebtesten", EN: "Most popular" },
  footer_copy:     { FR: "© 2025 TalentsDe — Togo · Bénin · Afrique", DE: "© 2025 TalentsDe — Togo · Benin · Afrika", EN: "© 2025 TalentsDe — Togo · Benin · Africa" },
};

const PACKS_T: Record<string, { name: Record<string,string>, features: Record<string,string[]> }> = {
  essentiel: {
    name: { FR: "Essentiel", DE: "Basis", EN: "Essential" },
    features: {
      FR: ["Accès aux offres","Profil candidat","Messagerie entreprises","Suivi candidature"],
      DE: ["Zugang zu Angeboten","Bewerberprofil","Firmennachrichten","Bewerbungsverfolgung"],
      EN: ["Access to offers","Candidate profile","Company messaging","Application tracking"],
    },
  },
  pro: {
    name: { FR: "Pro", DE: "Pro", EN: "Pro" },
    features: {
      FR: ["Tout Essentiel","Aide visa & ambassade","Suivi contrat & procédures","Meeting prioritaire","CV optimisé (DE)"],
      DE: ["Alles aus Basis","Visum- & Botschaftshilfe","Vertrags- & Verfahrensverfolgung","Prioritäts-Meeting","Optimierter Lebenslauf (DE)"],
      EN: ["All Essential","Visa & embassy help","Contract & procedure tracking","Priority meeting","Optimized CV (DE)"],
    },
  },
  premium: {
    name: { FR: "Premium", DE: "Premium", EN: "Premium" },
    features: {
      FR: ["Tout Pro","Réservation de vol","Logement à l'arrivée","Accueil à l'aéroport","Accompagnement installation"],
      DE: ["Alles aus Pro","Flugbuchung","Unterkunft bei Ankunft","Flughafenempfang","Einrichtungsbegleitung"],
      EN: ["All Pro","Flight booking","Housing on arrival","Airport pickup","Settlement support"],
    },
  },
};

export default function Home() {
  const { user, profile, loading } = useAuth();
  const router = useRouter();
  const [lang, setLang] = useState("FR");

  const t = (key: string) => T[key]?.[lang] || T[key]?.["FR"] || key;

  useEffect(() => {
    if (!loading && user && profile) {
      router.push(profile.user_type === "entreprise" ? "/entreprise" : "/candidat");
    }
  }, [user, profile, loading]);

  if (loading) return null;

  const domains = [
    { id: "sante", icon: "🏥", label: t("dom_sante"), desc: t("dom_sante_d"), count: 94, bg: "#FAECE7" },
    { id: "technique", icon: "🔧", label: t("dom_tech"), desc: t("dom_tech_d"), count: 78, bg: "#E6F1FB" },
    { id: "it", icon: "💻", label: t("dom_it"), desc: t("dom_it_d"), count: 52, bg: "#EEEDFE" },
    { id: "gastronomie", icon: "🍽️", label: t("dom_gastro"), desc: t("dom_gastro_d"), count: 36, bg: "#EAF3DE" },
  ];

  const steps = [
    ["1", t("how1t"), t("how1d")],
    ["2", t("how2t"), t("how2d")],
    ["3", t("how3t"), t("how3d")],
    ["4", t("how4t"), t("how4d")],
    ["5", t("how5t"), t("how5d")],
  ];

  return (
    <div style={{ minHeight: "100vh", background: "#fff" }}>
      {/* ── NAV ── */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "14px 32px", borderBottom: "0.5px solid #E8E6DE", background: "#fff" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
          <span style={{ fontSize: 18, fontWeight: 600 }}>Talents<span style={{ color: "#185FA5" }}>DE</span></span>
          <div style={{ display: "flex", gap: 24 }}>
            {[["nav_offres","#domaines"],["nav_entreprises","#domaines"],["nav_domaines","#domaines"],["nav_tarifs","#tarifs"]].map(([k,href])=>(
              <a key={k} href={href} style={{ fontSize: 13, color: "#888", textDecoration: "none" }}>{t(k)}</a>
            ))}
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
          <div style={{ display: "flex", gap: 6 }}>
            {["FR","DE","EN"].map(l=>(
              <button key={l} onClick={()=>setLang(l)} style={{ fontSize: 11, padding: "4px 10px", borderRadius: 20, border: lang===l?"none":"0.5px solid #E8E6DE", background: lang===l?"#185FA5":"#fff", color: lang===l?"#fff":"#888", cursor: "pointer", fontWeight: 500 }}>{l}</button>
            ))}
          </div>
          <Link href="/login" style={{ padding: "8px 16px", fontSize: 13, border: "0.5px solid #E8E6DE", borderRadius: 8, color: "#555", textDecoration: "none" }}>{t("nav_login")}</Link>
          <Link href="/signup" style={{ padding: "8px 16px", fontSize: 13, background: "#185FA5", color: "#fff", borderRadius: 8, textDecoration: "none", fontWeight: 500 }}>{t("nav_signup")}</Link>
        </div>
      </div>

      {/* ── HERO ── */}
      <div style={{ padding: "72px 32px 56px", textAlign: "center", background: "#F8F8F6" }}>
        <div style={{ display: "inline-block", background: "#E6F1FB", color: "#0C447C", fontSize: 12, padding: "4px 12px", borderRadius: 20, marginBottom: 20 }}>
          {t("hero_badge")}
        </div>
        <h1 style={{ fontSize: 36, fontWeight: 500, maxWidth: 600, margin: "0 auto 16px", lineHeight: 1.3 }}>
          {t("hero_title1")} {t("hero_title2")}
        </h1>
        <p style={{ fontSize: 15, color: "#888", maxWidth: 480, margin: "0 auto 36px", lineHeight: 1.6 }}>
          {t("hero_desc")}
        </p>
        <div style={{ display: "flex", gap: 12, justifyContent: "center" }}>
          <Link href="/signup?type=candidat" style={{ padding: "12px 28px", fontSize: 14, borderRadius: 8, background: "#185FA5", color: "#fff", fontWeight: 500, textDecoration: "none" }}>{t("btn_candidat")}</Link>
          <Link href="/signup?type=entreprise" style={{ padding: "12px 28px", fontSize: 14, borderRadius: 8, background: "#fff", color: "#333", border: "0.5px solid #E8E6DE", textDecoration: "none" }}>{t("btn_entreprise")}</Link>
        </div>
        <div style={{ display: "flex", gap: 40, justifyContent: "center", marginTop: 40 }}>
          {[["240+",t("stat_offres")],["1 200+",t("stat_candidats")],["85+",t("stat_entreprises")],["4 pays",t("stat_pays")]].map(([n,l])=>(
            <div key={l} style={{ textAlign: "center" }}>
              <div style={{ fontSize: 28, fontWeight: 500, color: "#185FA5" }}>{n}</div>
              <div style={{ fontSize: 12, color: "#888", marginTop: 2 }}>{l}</div>
            </div>
          ))}
        </div>
      </div>

      {/* ── DOMAINES ── */}
      <div id="domaines" style={{ padding: "48px 32px" }}>
        <div style={{ fontSize: 20, fontWeight: 500, marginBottom: 8 }}>{t("dom_title")}</div>
        <div style={{ fontSize: 13, color: "#888", marginBottom: 28 }}>{t("dom_sub")}</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16 }}>
          {domains.map(d=>(
            <Link href={`/signup?type=candidat&domaine=${d.id}`} key={d.id} style={{ background: "#fff", border: "0.5px solid #E8E6DE", borderRadius: 12, padding: "24px 20px", textDecoration: "none", color: "inherit" }}>
              <div style={{ width: 44, height: 44, borderRadius: 8, background: d.bg, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, marginBottom: 14 }}>{d.icon}</div>
              <div style={{ fontSize: 15, fontWeight: 500, marginBottom: 6, color: "#111" }}>{d.label}</div>
              <div style={{ fontSize: 12, color: "#888", lineHeight: 1.5 }}>{d.desc}</div>
              <div style={{ display: "inline-block", marginTop: 12, background: "#F1EFE8", color: "#888", fontSize: 11, padding: "3px 10px", borderRadius: 20 }}>{d.count} {t("dom_offres")}</div>
            </Link>
          ))}
        </div>
      </div>

      {/* ── COMMENT ÇA MARCHE ── */}
      <div style={{ padding: "48px 32px", background: "#F8F8F6" }}>
        <div style={{ fontSize: 20, fontWeight: 500, marginBottom: 8 }}>{t("how_title")}</div>
        <div style={{ fontSize: 13, color: "#888", marginBottom: 28 }}>{t("how_sub")}</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 16 }}>
          {steps.map(([n,title,desc])=>(
            <div key={n} style={{ textAlign: "center", padding: "20px 16px" }}>
              <div style={{ width: 32, height: 32, borderRadius: "50%", background: "#185FA5", color: "#fff", fontSize: 13, fontWeight: 500, display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 12px" }}>{n}</div>
              <div style={{ fontSize: 13, fontWeight: 500, marginBottom: 6 }}>{title}</div>
              <div style={{ fontSize: 12, color: "#888", lineHeight: 1.5 }}>{desc}</div>
            </div>
          ))}
        </div>
      </div>

      {/* ── PACKS ── */}
      <div id="tarifs" style={{ padding: "48px 32px" }}>
        <div style={{ fontSize: 20, fontWeight: 500, marginBottom: 8 }}>{t("pack_title")}</div>
        <div style={{ fontSize: 13, color: "#888", marginBottom: 28 }}>{t("pack_sub")}</div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16 }}>
          {[
            { key: "essentiel", price: "15€", period: "/mois", featured: false },
            { key: "pro", price: "35€", period: "/mois", featured: true },
            { key: "premium", price: "120€", period: lang==="FR"?" unique":lang==="DE"?" einmalig":" one-time", featured: false },
          ].map(p=>(
            <div key={p.key} style={{ background: "#fff", border: p.featured?"2px solid #185FA5":"0.5px solid #E8E6DE", borderRadius: 12, padding: 20 }}>
              {p.featured && <div style={{ background: "#E6F1FB", color: "#0C447C", fontSize: 11, padding: "3px 10px", borderRadius: 20, display: "inline-block", marginBottom: 10, fontWeight: 500 }}>{t("pack_best")}</div>}
              <div style={{ fontSize: 15, fontWeight: 500, marginBottom: 6 }}>{PACKS_T[p.key].name[lang]}</div>
              <div style={{ fontSize: 22, fontWeight: 500, color: "#185FA5", margin: "8px 0" }}>{p.price} <span style={{ fontSize: 13, color: "#888", fontWeight: 400 }}>{p.period}</span></div>
              <ul style={{ listStyle: "none", padding: 0, marginTop: 12 }}>
                {PACKS_T[p.key].features[lang].map(f=>(
                  <li key={f} style={{ fontSize: 12, color: "#888", padding: "4px 0", borderBottom: "0.5px solid #E8E6DE" }}>
                    <span style={{ color: "#3B6D11", fontSize: 11, marginRight: 6 }}>✓</span>{f}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* ── FOOTER ── */}
      <div style={{ background: "#F8F8F6", borderTop: "0.5px solid #E8E6DE", padding: 32, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
        <span style={{ fontSize: 16, fontWeight: 500 }}>Talents<span style={{ color: "#185FA5" }}>DE</span></span>
        <div style={{ display: "flex", gap: 20 }}>
          {(lang==="DE"?["Über uns","Bedingungen","Datenschutz","Kontakt","Blog"]:lang==="EN"?["About","Terms","Privacy","Contact","Blog"]:["À propos","Conditions","Confidentialité","Contact","Blog"]).map(l=>(
            <a key={l} style={{ fontSize: 12, color: "#888", textDecoration: "none", cursor: "pointer" }}>{l}</a>
          ))}
        </div>
        <span style={{ fontSize: 12, color: "#888" }}>{t("footer_copy")}</span>
      </div>
    </div>
  );
}