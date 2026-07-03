"use client";
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import Link from "next/link";

const DOMAINE_LABELS: Record<string,string> = { sante:"Santé", technique:"Technique", it:"IT", gastronomie:"Gastronomie" };
const STATUTS: Record<string,[string,string]> = {
  soumise:["Soumise","bg-blue-50 text-blue-700 border-blue-200"],
  consultee:["Consultée","bg-purple-50 text-purple-700 border-purple-200"],
  acceptee:["Acceptée","bg-green-50 text-green-700 border-green-200"],
  rejetee:["Rejetée","bg-red-50 text-red-600 border-red-200"],
  entretien:["Entretien","bg-amber-50 text-amber-700 border-amber-200"],
  contrat:["Contrat en cours","bg-orange-50 text-orange-700 border-orange-200"],
  visa:["Visa en cours","bg-indigo-50 text-indigo-700 border-indigo-200"],
  arrivee:["Arrivée","bg-emerald-50 text-emerald-700 border-emerald-200"],
};

const TIMELINE_STEPS = ["soumise","consultee","acceptee","entretien","contrat","visa","arrivee"];

export default function CandidatDashboard() {
  const { user, profile, loading, signOut } = useAuth();
  const router = useRouter();
  const [candidat, setCandidat] = useState<any>(null);
  const [offres, setOffres] = useState<any[]>([]);
  const [candidatures, setCandidatures] = useState<any[]>([]);
  const [tab, setTab] = useState("dashboard");

  useEffect(() => {
    if (!loading && !user) { router.push("/login"); return; }
    if (user) loadData();
  }, [user, loading]);

  const loadData = async () => {
    const { data: c } = await supabase.from("candidats").select("*").eq("user_id", user.id).single();
    setCandidat(c);
    const { data: o } = await supabase.from("offres").select("*, entreprise:entreprises(nom_entreprise, localisation)").eq("active", true).order("created_at", { ascending: false }).limit(20);
    setOffres(o || []);
    if (c) {
      const { data: ca } = await supabase.from("candidatures").select("*, offre:offres(titre, localisation, entreprise:entreprises(nom_entreprise))").eq("candidat_id", c.id).order("created_at", { ascending: false });
      setCandidatures(ca || []);
    }
  };

  const postuler = async (offreId: string) => {
    if (!candidat) return;
    const { error } = await supabase.from("candidatures").insert({ candidat_id: candidat.id, offre_id: offreId, statut: "soumise" });
    if (error) { alert(error.message); return; }
    alert("Candidature envoyée !");
    loadData(); setTab("candidatures");
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="w-8 h-8 border-2 border-[#185FA5] border-t-transparent rounded-full animate-spin" /></div>;

  const initials = profile?.name?.split(" ").map((n:string)=>n[0]).join("").slice(0,2).toUpperCase();
  const completude = candidat ? (40 + (candidat.cv_url?20:0) + (candidat.preuve_url?15:0) + (candidat.bio?10:0) + ((candidat.competences||[]).length>0?15:0)) : 0;

  const TABS = [
    { key:"dashboard", icon:"◉", label:"Tableau de bord" },
    { key:"offres", icon:"🔍", label:"Offres" },
    { key:"candidatures", icon:"📋", label:"Candidatures" },
    { key:"profil", icon:"👤", label:"Mon profil" },
    { key:"visa", icon:"📍", label:"Suivi visa" },
    { key:"messages", icon:"✉️", label:"Messages" },
  ];

  return (
    <div className="min-h-screen flex bg-[#F8F8F6]">
      {/* Sidebar */}
      <aside className="w-[240px] bg-white border-r border-gray-100 flex flex-col shrink-0 sticky top-0 h-screen">
        <div className="px-5 py-5 border-b border-gray-100">
          <Link href="/" className="text-xl font-bold">Talents<span className="text-[#185FA5]">DE</span></Link>
        </div>
        <nav className="flex-1 py-3">
          {TABS.map(t=>(
            <button key={t.key} onClick={()=>setTab(t.key)}
              className={`sidebar-link w-full text-left ${tab===t.key?"active":""}`}>
              <span>{t.icon}</span>{t.label}
              {t.key==="candidatures" && candidatures.length>0 && <span className="ml-auto bg-[#185FA5] text-white text-[10px] px-1.5 py-0.5 rounded-full">{candidatures.length}</span>}
            </button>
          ))}
        </nav>
        <div className="p-4 border-t border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-[#E6F1FB] flex items-center justify-center text-xs font-bold text-[#185FA5]">{initials}</div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold truncate">{profile?.name}</p>
              <p className="text-xs text-gray-400 truncate">{candidat?.pack || "Pack Essentiel"}</p>
            </div>
          </div>
          <button onClick={()=>{signOut();router.push("/");}} className="w-full mt-3 text-xs text-gray-400 hover:text-red-500 transition text-left">Déconnexion</button>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 p-6 overflow-y-auto">

        {/* ── Dashboard ── */}
        {tab==="dashboard" && (
          <div>
            <div className="mb-6">
              <h1 className="text-2xl font-bold">Bonjour, {profile?.name?.split(" ")[0]} 👋</h1>
              <p className="text-gray-500 text-sm mt-1">{candidat?.metier} · {candidat?.pays}</p>
            </div>

            {/* Complétude */}
            {completude < 100 && (
              <div className="bg-white rounded-2xl border border-gray-100 p-5 mb-5 cursor-pointer hover:shadow-sm transition" onClick={()=>setTab("profil")}>
                <div className="flex justify-between mb-2"><span className="text-sm font-semibold">Complétude du profil</span><span className="text-sm font-bold text-[#185FA5]">{Math.min(completude,100)}%</span></div>
                <div className="h-2 bg-gray-100 rounded-full overflow-hidden"><div className="h-full bg-[#185FA5] rounded-full transition-all" style={{width:`${completude}%`}}/></div>
                <p className="text-xs text-gray-400 mt-2">Complétez votre profil pour apparaître en tête des résultats →</p>
              </div>
            )}

            {/* Métriques */}
            <div className="grid grid-cols-4 gap-4 mb-6">
              {[["Candidatures",candidatures.length,"text-[#185FA5]"],["Vues profil",23,"text-gray-800"],["Meetings",candidatures.filter(c=>c.statut==="entretien").length,"text-[#854F0B]"],["Statut visa","En cours","text-[#3B6D11] text-sm"]].map(([l,v,c])=>(
                <div key={l as string} className="bg-white rounded-xl border border-gray-100 p-4">
                  <div className={`text-2xl font-bold ${c}`}>{v}</div>
                  <div className="text-xs text-gray-400 mt-1">{l as string}</div>
                </div>
              ))}
            </div>

            {/* Candidatures récentes + Offres recommandées */}
            <div className="grid grid-cols-2 gap-5">
              <div>
                <div className="flex justify-between items-center mb-3">
                  <h2 className="font-bold">Mes candidatures</h2>
                  <button onClick={()=>setTab("candidatures")} className="text-sm text-[#185FA5] hover:underline">Voir tout</button>
                </div>
                {candidatures.length===0 ? (
                  <div className="bg-white rounded-2xl border border-gray-100 p-8 text-center">
                    <span className="text-4xl block mb-3">📋</span>
                    <p className="text-sm text-gray-400 mb-3">Aucune candidature encore</p>
                    <button onClick={()=>setTab("offres")} className="px-4 py-2 bg-[#185FA5] text-white text-sm rounded-xl font-medium">Voir les offres</button>
                  </div>
                ) : candidatures.slice(0,3).map(c=>{
                  const [label, cls] = STATUTS[c.statut]||["?","bg-gray-100 text-gray-500"];
                  return (
                    <div key={c.id} className="bg-white rounded-xl border border-gray-100 p-4 mb-2 hover:shadow-sm transition">
                      <div className="flex justify-between items-start">
                        <div><h3 className="text-sm font-bold">{c.offre?.titre}</h3><p className="text-xs text-gray-400 mt-0.5">{c.offre?.entreprise?.nom_entreprise}</p></div>
                        <span className={`text-xs px-2.5 py-1 rounded-lg font-semibold border ${cls}`}>{label}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
              <div>
                <div className="flex justify-between items-center mb-3">
                  <h2 className="font-bold">Offres recommandées</h2>
                  <button onClick={()=>setTab("offres")} className="text-sm text-[#185FA5] hover:underline">Voir tout</button>
                </div>
                {offres.slice(0,3).map(o=>(
                  <div key={o.id} className="bg-white rounded-xl border border-gray-100 p-4 mb-2 hover:shadow-sm transition cursor-pointer" onClick={()=>setTab("offres")}>
                    <h3 className="text-sm font-bold">{o.titre}</h3>
                    <p className="text-xs text-gray-400 mt-0.5">{o.entreprise?.nom_entreprise}</p>
                    <div className="flex gap-1.5 mt-2">
                      <span className="bg-blue-50 text-blue-700 text-xs px-2 py-0.5 rounded-lg">{o.type_contrat}</span>
                      <span className="bg-amber-50 text-amber-700 text-xs px-2 py-0.5 rounded-lg">{o.niveau_allemand_requis}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ── Offres ── */}
        {tab==="offres" && (
          <div>
            <h1 className="text-2xl font-bold mb-1">Offres disponibles</h1>
            <p className="text-sm text-gray-400 mb-5">{offres.length} offre{offres.length>1?"s":""}</p>
            {offres.length===0 ? (
              <div className="bg-white rounded-2xl border border-gray-100 p-16 text-center">
                <span className="text-5xl block mb-4">🔍</span><h3 className="font-bold text-lg mb-2">Aucune offre</h3>
              </div>
            ) : (
              <div className="space-y-3">
                {offres.map(o=>{
                  const dejaPostule = candidatures.some(c=>c.offre_id===o.id);
                  return (
                    <div key={o.id} className="bg-white rounded-2xl border border-gray-100 p-5 hover:shadow-md hover:border-gray-200 transition-all group">
                      <div className="flex justify-between items-start gap-4">
                        <div className="flex gap-4 flex-1">
                          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#E6F1FB] to-blue-100 flex items-center justify-center text-base font-bold text-[#185FA5] shrink-0">{o.entreprise?.nom_entreprise?.charAt(0)}</div>
                          <div className="flex-1">
                            <h3 className="font-bold group-hover:text-[#185FA5] transition">{o.titre}</h3>
                            <p className="text-sm text-gray-500 mt-0.5">{o.entreprise?.nom_entreprise} · 📍 {o.localisation}</p>
                            <div className="flex flex-wrap gap-1.5 mt-3">
                              <span className="bg-blue-50 text-blue-700 text-xs px-2.5 py-1 rounded-lg font-medium">{o.type_contrat}</span>
                              <span className="bg-amber-50 text-amber-700 text-xs px-2.5 py-1 rounded-lg font-medium">{o.niveau_allemand_requis}+</span>
                              {o.salaire_min && <span className="bg-green-50 text-green-700 text-xs px-2.5 py-1 rounded-lg font-medium">{o.salaire_min.toLocaleString()}–{o.salaire_max?.toLocaleString()}€/mois</span>}
                            </div>
                            {o.description && <p className="text-sm text-gray-400 mt-3 line-clamp-2">{o.description}</p>}
                          </div>
                        </div>
                        <div className="shrink-0">
                          {dejaPostule ? (
                            <span className="inline-flex items-center gap-1 text-xs text-green-600 font-semibold bg-green-50 px-3 py-2 rounded-xl border border-green-200">✓ Postulé</span>
                          ) : (
                            <button onClick={()=>postuler(o.id)} className="px-5 py-2.5 bg-[#185FA5] text-white text-sm rounded-xl hover:bg-[#0C447C] transition font-semibold shadow-sm">Postuler</button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ── Candidatures ── */}
        {tab==="candidatures" && (
          <div>
            <h1 className="text-2xl font-bold mb-1">Mes candidatures</h1>
            <p className="text-sm text-gray-400 mb-5">{candidatures.length} candidature{candidatures.length>1?"s":""}</p>
            {candidatures.length===0 ? (
              <div className="bg-white rounded-2xl border border-gray-100 p-16 text-center">
                <span className="text-5xl block mb-4">📋</span>
                <h3 className="font-bold text-lg mb-2">Aucune candidature</h3>
                <button onClick={()=>setTab("offres")} className="px-6 py-2.5 bg-[#185FA5] text-white text-sm rounded-xl font-medium mt-2">Voir les offres</button>
              </div>
            ) : (
              <div className="space-y-3">
                {candidatures.map(c=>{
                  const [label, cls] = STATUTS[c.statut]||["?","bg-gray-100 text-gray-500"];
                  const stepIdx = TIMELINE_STEPS.indexOf(c.statut);
                  const pct = Math.round(((stepIdx+1)/TIMELINE_STEPS.length)*100);
                  return (
                    <div key={c.id} className="bg-white rounded-2xl border border-gray-100 p-5">
                      <div className="flex justify-between items-start mb-3">
                        <div><h3 className="font-bold">{c.offre?.titre}</h3><p className="text-sm text-gray-500 mt-0.5">{c.offre?.entreprise?.nom_entreprise} · 📍 {c.offre?.localisation}</p><p className="text-xs text-gray-400 mt-1">Postulé le {new Date(c.created_at).toLocaleDateString("fr-FR",{day:"numeric",month:"long",year:"numeric"})}</p></div>
                        <span className={`text-xs px-3 py-1.5 rounded-xl font-semibold border ${cls}`}>{label}</span>
                      </div>
                      {c.statut!=="rejetee" && (
                        <div>
                          <div className="h-1.5 bg-gray-100 rounded-full overflow-hidden"><div className="h-full bg-[#185FA5] rounded-full transition-all" style={{width:`${pct}%`}}/></div>
                          <p className="text-xs text-gray-400 mt-1">Étape {stepIdx+1} / {TIMELINE_STEPS.length}</p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ── Profil ── */}
        {tab==="profil" && candidat && (
          <div className="max-w-2xl">
            <h1 className="text-2xl font-bold mb-5">Mon profil</h1>
            <div className="bg-white rounded-2xl border border-gray-100 p-6 mb-5">
              <div className="flex items-center gap-4 mb-6 pb-6 border-b border-gray-100">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#E6F1FB] to-blue-100 flex items-center justify-center text-2xl font-bold text-[#185FA5]">{initials}</div>
                <div>
                  <h3 className="font-bold text-xl">{profile?.name}</h3>
                  <p className="text-sm text-gray-500">{candidat.metier} · {candidat.pays}</p>
                  <div className="flex gap-2 mt-2">
                    <span className="bg-blue-50 text-blue-700 text-xs px-2 py-0.5 rounded-lg font-medium">{DOMAINE_LABELS[candidat.domaine]}</span>
                    <span className="bg-amber-50 text-amber-700 text-xs px-2 py-0.5 rounded-lg font-medium">Allemand {candidat.niveau_allemand}</span>
                  </div>
                </div>
              </div>
              <div className="mb-4">
                <div className="flex justify-between mb-1"><span className="text-xs text-gray-400">Complétude</span><span className="text-xs font-bold text-[#185FA5]">{Math.min(completude,100)}%</span></div>
                <div className="h-2 bg-gray-100 rounded-full overflow-hidden"><div className="h-full bg-[#185FA5] rounded-full" style={{width:`${completude}%`}}/></div>
              </div>
              {[["Métier",candidat.metier],["Domaine",DOMAINE_LABELS[candidat.domaine]],["Niveau allemand",candidat.niveau_allemand],["Expérience",candidat.experience+" ans"],["Pays",candidat.pays],["CV",candidat.cv_url?"Téléchargé":"Non fourni"],["RDV ambassade",candidat.rdv_ambassade?"Planifié":"Non"],["Statut visa",(candidat.statut_visa||"").replace(/_/g," ")]].map(([k,v])=>(
                <div key={k} className="flex justify-between py-3 border-b border-gray-50 last:border-0 text-sm">
                  <span className="text-gray-400">{k}</span>
                  <span className={`font-semibold ${v==="Non fourni"||v==="Non"?"text-amber-600":"text-gray-900"}`}>{v}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── Suivi visa ── */}
        {tab==="visa" && (
          <div className="max-w-2xl">
            <h1 className="text-2xl font-bold mb-1">Suivi visa & procédures</h1>
            <p className="text-sm text-gray-400 mb-6">Suivez l&apos;avancement de vos démarches</p>
            <div className="bg-white rounded-2xl border border-gray-100 p-6">
              {["Candidature acceptée","Contrat signé","Dossier ambassade","RDV ambassade","Visa demandé","Visa obtenu","Vol réservé","Arrivée en Allemagne"].map((step,i)=>(
                <div key={step} className="flex gap-4">
                  <div className="flex flex-col items-center">
                    <div className={`w-4 h-4 rounded-full border-2 mt-1 ${i<1?"bg-[#3B6D11] border-[#3B6D11]":i===1?"bg-[#185FA5] border-[#185FA5]":"border-gray-300"}`}>
                      {i<1 && <span className="text-white text-[8px] flex items-center justify-center h-full">✓</span>}
                    </div>
                    {i<7 && <div className={`w-0.5 flex-1 my-1 ${i<1?"bg-[#3B6D11]":"bg-gray-200"}`}/>}
                  </div>
                  <div className="pb-5">
                    <p className={`text-sm font-semibold ${i<1?"text-[#3B6D11]":i===1?"text-[#185FA5]":"text-gray-400"}`}>{step}</p>
                    {i===1 && <span className="text-xs bg-[#E6F1FB] text-[#185FA5] px-2 py-0.5 rounded-lg mt-1 inline-block">Étape actuelle</span>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── Messages ── */}
        {tab==="messages" && (
          <div className="text-center py-20">
            <span className="text-5xl block mb-4">✉️</span>
            <h2 className="text-xl font-bold mb-2">Messagerie</h2>
            <p className="text-gray-400">Les entreprises pourront vous contacter ici après avoir consulté votre profil.</p>
          </div>
        )}
      </main>
    </div>
  );
}