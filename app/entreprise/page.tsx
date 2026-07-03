"use client";
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import Link from "next/link";

const DOMAINES = [
  { id: "sante", label: "Santé", icon: "🏥" },
  { id: "technique", label: "Technique", icon: "🔧" },
  { id: "it", label: "IT", icon: "💻" },
  { id: "gastronomie", label: "Gastronomie", icon: "🍽️" },
];
const NIVEAUX = ["A1","A2","B1","B2","C1","C2"];
const STATUTS: Record<string,[string,string]> = {
  soumise:["Soumise","bg-blue-50 text-blue-700 border-blue-200"],
  acceptee:["Acceptée","bg-green-50 text-green-700 border-green-200"],
  rejetee:["Rejetée","bg-red-50 text-red-600 border-red-200"],
  entretien:["Entretien","bg-amber-50 text-amber-700 border-amber-200"],
  contrat:["Contrat","bg-orange-50 text-orange-700 border-orange-200"],
  visa:["Visa","bg-indigo-50 text-indigo-700 border-indigo-200"],
};

export default function EntrepriseDashboard() {
  const { user, profile, loading, signOut } = useAuth();
  const router = useRouter();
  const [entreprise, setEntreprise] = useState<any>(null);
  const [offres, setOffres] = useState<any[]>([]);
  const [candidatures, setCandidatures] = useState<any[]>([]);
  const [tab, setTab] = useState("dashboard");

  // Formulaire offre
  const [titre, setTitre] = useState("");
  const [desc, setDesc] = useState("");
  const [domaine, setDomaine] = useState("sante");
  const [loc, setLoc] = useState("");
  const [contrat, setContrat] = useState("CDI");
  const [niveau, setNiveau] = useState("B1");
  const [expReq, setExpReq] = useState("0");
  const [salMin, setSalMin] = useState("");
  const [salMax, setSalMax] = useState("");

  useEffect(() => {
    if (!loading && !user) { router.push("/login"); return; }
    if (user) loadData();
  }, [user, loading]);

  const loadData = async () => {
    const { data: e } = await supabase.from("entreprises").select("*").eq("user_id", user.id).single();
    setEntreprise(e);
    if (!e) return;
    setLoc(e.localisation || "");

    const { data: o } = await supabase.from("offres").select("*").eq("entreprise_id", e.id).order("created_at", { ascending: false });
    setOffres(o || []);

    const offreIds = (o || []).map((x: any) => x.id);
    if (offreIds.length) {
      const { data: c } = await supabase.from("candidatures").select("*, candidat:candidats(*, profile:profiles(name, email)), offre:offres(titre)").in("offre_id", offreIds).order("created_at", { ascending: false });
      setCandidatures(c || []);
    }
  };

  const publierOffre = async () => {
    if (!titre || !desc || !loc || !entreprise) { alert("Remplissez tous les champs obligatoires."); return; }
    const { error } = await supabase.from("offres").insert({
      entreprise_id: entreprise.id, titre, description: desc, domaine, localisation: loc,
      type_contrat: contrat, niveau_allemand_requis: niveau,
      experience_requise: parseInt(expReq) || 0,
      salaire_min: salMin ? parseInt(salMin) : null, salaire_max: salMax ? parseInt(salMax) : null, active: true,
    });
    if (error) { alert(error.message); return; }
    alert("Offre publiée !");
    setTitre(""); setDesc(""); setSalMin(""); setSalMax(""); setExpReq("0");
    setTab("offres"); loadData();
  };

  const updateCandidature = async (id: string, statut: string) => {
    await supabase.from("candidatures").update({ statut }).eq("id", id);
    setCandidatures(prev => prev.map(c => c.id === id ? { ...c, statut } : c));
  };

  if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="w-8 h-8 border-2 border-[#185FA5] border-t-transparent rounded-full animate-spin" /></div>;

  const TABS = [
    { key: "dashboard", icon: "◉", label: "Tableau de bord" },
    { key: "offres", icon: "📋", label: "Mes offres" },
    { key: "candidatures", icon: "👥", label: "Candidatures reçues" },
    { key: "creer", icon: "➕", label: "Publier une offre" },
    { key: "messages", icon: "✉️", label: "Messages" },
    { key: "profil", icon: "🏢", label: "Profil entreprise" },
  ];

  return (
    <div className="min-h-screen flex bg-[#F8F8F6]">
      {/* Sidebar */}
      <aside className="w-[240px] bg-white border-r border-gray-100 flex flex-col shrink-0 sticky top-0 h-screen">
        <div className="px-5 py-5 border-b border-gray-100">
          <Link href="/" className="text-xl font-bold">Talents<span className="text-[#185FA5]">DE</span></Link>
        </div>
        {/* Entreprise info */}
        <div className="px-5 py-4 border-b border-gray-100">
          <p className="font-bold text-sm">{entreprise?.nom_entreprise}</p>
          <div className="flex items-center gap-2 mt-2">
            <span className="bg-green-50 text-green-700 text-xs px-2 py-0.5 rounded-full font-medium border border-green-200">✓ Vérifiée</span>
          </div>
          <p className="text-xs text-gray-400 mt-1">Code : {entreprise?.code_auth}</p>
        </div>
        <nav className="flex-1 py-3">
          {TABS.map(t => (
            <button key={t.key} onClick={() => setTab(t.key)}
              className={`sidebar-link w-full text-left ${tab === t.key ? "active" : ""}`}>
              <span>{t.icon}</span>{t.label}
              {t.key === "candidatures" && candidatures.filter(c => c.statut === "soumise").length > 0 && (
                <span className="ml-auto bg-[#185FA5] text-white text-[10px] px-1.5 py-0.5 rounded-full">{candidatures.filter(c => c.statut === "soumise").length}</span>
              )}
            </button>
          ))}
        </nav>
        <div className="p-4 border-t border-gray-100">
          <button onClick={() => { signOut(); router.push("/"); }} className="w-full text-xs text-gray-400 hover:text-red-500 transition text-left">Déconnexion</button>
        </div>
      </aside>

      {/* Main */}
      <main className="flex-1 p-6 overflow-y-auto">

        {/* ── Dashboard ── */}
        {tab === "dashboard" && (
          <div>
            <h1 className="text-2xl font-bold mb-1">Tableau de bord</h1>
            <p className="text-sm text-gray-400 mb-6">{entreprise?.nom_entreprise} · {entreprise?.localisation}</p>

            <div className="grid grid-cols-4 gap-4 mb-6">
              {[
                ["Offres actives", offres.filter(o => o.active).length, "text-[#185FA5]"],
                ["Candidatures reçues", candidatures.length, "text-gray-800"],
                ["Profils retenus", candidatures.filter(c => c.statut === "acceptee").length, "text-[#3B6D11]"],
                ["En attente", candidatures.filter(c => c.statut === "soumise").length, "text-[#854F0B]"],
              ].map(([l, v, c]) => (
                <div key={l as string} className="bg-white rounded-xl border border-gray-100 p-4">
                  <div className={`text-2xl font-bold ${c}`}>{v as number}</div>
                  <div className="text-xs text-gray-400 mt-1">{l as string}</div>
                </div>
              ))}
            </div>

            <button onClick={() => setTab("creer")} className="w-full py-4 bg-[#185FA5] text-white rounded-xl font-semibold hover:bg-[#0C447C] transition text-lg mb-6 flex items-center justify-center gap-2">
              <span className="text-xl">+</span> Publier une nouvelle offre
            </button>

            {/* Candidatures récentes */}
            <div className="grid grid-cols-2 gap-5">
              <div>
                <div className="flex justify-between items-center mb-3">
                  <h2 className="font-bold">Nouvelles candidatures</h2>
                  <button onClick={() => setTab("candidatures")} className="text-sm text-[#185FA5] hover:underline">Voir tout</button>
                </div>
                {candidatures.filter(c => c.statut === "soumise").length === 0 ? (
                  <div className="bg-white rounded-2xl border border-gray-100 p-8 text-center">
                    <span className="text-4xl block mb-3">👥</span>
                    <p className="text-sm text-gray-400">Aucune candidature en attente</p>
                  </div>
                ) : candidatures.filter(c => c.statut === "soumise").slice(0, 3).map(c => (
                  <div key={c.id} className="bg-white rounded-xl border border-gray-100 p-4 mb-2">
                    <div className="flex items-center gap-3 mb-2">
                      <div className="w-9 h-9 rounded-full bg-[#E6F1FB] flex items-center justify-center text-xs font-bold text-[#185FA5]">
                        {c.candidat?.profile?.name?.split(" ").map((n: string) => n[0]).join("").slice(0, 2).toUpperCase()}
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-bold">{c.candidat?.profile?.name}</p>
                        <p className="text-xs text-gray-400">{c.candidat?.metier} · {c.candidat?.experience} ans · {c.candidat?.niveau_allemand}</p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button onClick={() => updateCandidature(c.id, "acceptee")} className="flex-1 py-2 bg-green-50 border border-green-200 text-green-700 text-xs rounded-lg font-semibold hover:bg-green-100">✓ Accepter</button>
                      <button onClick={() => updateCandidature(c.id, "rejetee")} className="flex-1 py-2 bg-red-50 border border-red-200 text-red-600 text-xs rounded-lg font-semibold hover:bg-red-100">✗ Rejeter</button>
                    </div>
                  </div>
                ))}
              </div>
              <div>
                <div className="flex justify-between items-center mb-3">
                  <h2 className="font-bold">Mes offres</h2>
                  <button onClick={() => setTab("offres")} className="text-sm text-[#185FA5] hover:underline">Gérer</button>
                </div>
                {offres.slice(0, 3).map(o => (
                  <div key={o.id} className="bg-white rounded-xl border border-gray-100 p-4 mb-2 flex justify-between items-center">
                    <div><h3 className="text-sm font-bold">{o.titre}</h3><p className="text-xs text-gray-400 mt-0.5">{o.localisation} · {o.type_contrat}</p></div>
                    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${o.active ? "bg-green-50 text-green-700" : "bg-gray-100 text-gray-500"}`}>{o.active ? "Active" : "Inactive"}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* ── Mes offres ── */}
        {tab === "offres" && (
          <div>
            <div className="flex justify-between items-center mb-5">
              <div><h1 className="text-2xl font-bold">Mes offres</h1><p className="text-sm text-gray-400 mt-0.5">{offres.length} offre{offres.length > 1 ? "s" : ""}</p></div>
              <button onClick={() => setTab("creer")} className="px-5 py-2.5 bg-[#185FA5] text-white text-sm rounded-xl font-semibold hover:bg-[#0C447C]">+ Nouvelle offre</button>
            </div>
            {offres.length === 0 ? (
              <div className="bg-white rounded-2xl border border-gray-100 p-16 text-center">
                <span className="text-5xl block mb-4">📋</span><h3 className="font-bold text-lg mb-2">Aucune offre publiée</h3>
                <button onClick={() => setTab("creer")} className="px-6 py-2.5 bg-[#185FA5] text-white text-sm rounded-xl font-medium mt-2">Créer une offre</button>
              </div>
            ) : (
              <div className="space-y-3">
                {offres.map(o => (
                  <div key={o.id} className="bg-white rounded-2xl border border-gray-100 p-5 flex justify-between items-center hover:shadow-sm transition">
                    <div>
                      <h3 className="font-bold">{o.titre}</h3>
                      <p className="text-sm text-gray-500 mt-0.5">{o.localisation} · {o.type_contrat}</p>
                      <div className="flex gap-1.5 mt-2">
                        <span className="bg-amber-50 text-amber-700 text-xs px-2 py-0.5 rounded-lg">{o.niveau_allemand_requis}+</span>
                        {o.salaire_min && <span className="bg-green-50 text-green-700 text-xs px-2 py-0.5 rounded-lg">{o.salaire_min.toLocaleString()}€/mois</span>}
                      </div>
                    </div>
                    <span className={`text-xs px-3 py-1 rounded-full font-medium ${o.active ? "bg-green-50 text-green-700 border border-green-200" : "bg-gray-100 text-gray-500"}`}>{o.active ? "Active" : "Inactive"}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* ── Candidatures reçues ── */}
        {tab === "candidatures" && (
          <div>
            <h1 className="text-2xl font-bold mb-1">Candidatures reçues</h1>
            <p className="text-sm text-gray-400 mb-5">{candidatures.length} candidature{candidatures.length > 1 ? "s" : ""}</p>
            {candidatures.length === 0 ? (
              <div className="bg-white rounded-2xl border border-gray-100 p-16 text-center">
                <span className="text-5xl block mb-4">👥</span><h3 className="font-bold text-lg">Aucune candidature reçue</h3>
              </div>
            ) : (
              <div className="space-y-3">
                {candidatures.map(c => {
                  const [label, cls] = STATUTS[c.statut] || ["?", "bg-gray-100 text-gray-500"];
                  return (
                    <div key={c.id} className="bg-white rounded-2xl border border-gray-100 p-5 hover:shadow-sm transition">
                      <div className="flex items-center gap-4 mb-4">
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[#E6F1FB] to-blue-100 flex items-center justify-center text-sm font-bold text-[#185FA5]">
                          {c.candidat?.profile?.name?.split(" ").map((n: string) => n[0]).join("").slice(0, 2).toUpperCase()}
                        </div>
                        <div className="flex-1">
                          <h3 className="font-bold">{c.candidat?.profile?.name}</h3>
                          <p className="text-sm text-gray-500">{c.candidat?.metier} · {c.candidat?.experience} ans · Allemand {c.candidat?.niveau_allemand} · {c.candidat?.pays}</p>
                        </div>
                        <span className={`text-xs px-3 py-1.5 rounded-xl font-semibold border ${cls}`}>{label}</span>
                      </div>

                      <div className="bg-[#F8F8F6] rounded-xl px-4 py-2 mb-4 text-sm">
                        <span className="text-gray-400">Offre : </span><span className="font-semibold">{c.offre?.titre}</span>
                      </div>

                      {/* Badges candidat */}
                      <div className="flex flex-wrap gap-2 mb-4">
                        {c.candidat?.cv_url && <span className="bg-green-50 text-green-700 text-xs px-2.5 py-1 rounded-lg border border-green-200 font-medium">✓ CV</span>}
                        {c.candidat?.preuve_url && <span className="bg-green-50 text-green-700 text-xs px-2.5 py-1 rounded-lg border border-green-200 font-medium">✓ Exp. vérifiée</span>}
                        <span className="bg-blue-50 text-blue-700 text-xs px-2.5 py-1 rounded-lg font-medium">{c.candidat?.domaine}</span>
                      </div>

                      {/* Actions */}
                      {c.statut === "soumise" && (
                        <div className="flex gap-2">
                          <button onClick={() => updateCandidature(c.id, "acceptee")} className="flex-1 py-2.5 bg-green-50 border border-green-200 text-green-700 text-sm rounded-xl font-semibold hover:bg-green-100 transition">✓ Accepter</button>
                          <button onClick={() => updateCandidature(c.id, "entretien")} className="flex-1 py-2.5 bg-blue-50 border border-blue-200 text-blue-700 text-sm rounded-xl font-semibold hover:bg-blue-100 transition">📅 Entretien</button>
                          <button onClick={() => { if (confirm("Rejeter cette candidature ?")) updateCandidature(c.id, "rejetee"); }} className="flex-1 py-2.5 bg-red-50 border border-red-200 text-red-600 text-sm rounded-xl font-semibold hover:bg-red-100 transition">✗ Rejeter</button>
                        </div>
                      )}
                      {c.statut === "acceptee" && (
                        <div className="flex gap-2">
                          <button onClick={() => updateCandidature(c.id, "entretien")} className="flex-1 py-2.5 bg-amber-50 border border-amber-200 text-amber-700 text-sm rounded-xl font-semibold hover:bg-amber-100 transition">📅 Planifier entretien</button>
                          <button onClick={() => updateCandidature(c.id, "contrat")} className="flex-1 py-2.5 bg-orange-50 border border-orange-200 text-orange-700 text-sm rounded-xl font-semibold hover:bg-orange-100 transition">📝 Passer au contrat</button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* ── Créer offre ── */}
        {tab === "creer" && (
          <div className="max-w-2xl">
            <h1 className="text-2xl font-bold mb-1">Publier une offre</h1>
            <p className="text-sm text-gray-400 mb-6">Renseignez les détails du poste</p>

            <div className="bg-white rounded-2xl border border-gray-100 p-6">
              <label className="block text-sm font-semibold mb-2">Titre du poste *</label>
              <input value={titre} onChange={e => setTitre(e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-[#185FA5] bg-white mb-5" placeholder="Infirmier(ère) soins intensifs" />

              <label className="block text-sm font-semibold mb-3">Domaine *</label>
              <div className="grid grid-cols-2 gap-3 mb-5">
                {DOMAINES.map(d => (
                  <button key={d.id} onClick={() => setDomaine(d.id)}
                    className={`flex items-center gap-3 px-4 py-3 rounded-xl border-2 text-sm transition ${domaine === d.id ? "border-[#185FA5] bg-[#E6F1FB] font-semibold" : "border-gray-200 hover:border-gray-300"}`}>
                    <span className="text-xl">{d.icon}</span>{d.label}
                  </button>
                ))}
              </div>

              <label className="block text-sm font-semibold mb-2">Description du poste *</label>
              <textarea value={desc} onChange={e => setDesc(e.target.value)} rows={4}
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-[#185FA5] bg-white mb-5" placeholder="Décrivez le poste, les missions, l'environnement..." />

              <label className="block text-sm font-semibold mb-2">Localisation *</label>
              <input value={loc} onChange={e => setLoc(e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-[#185FA5] bg-white mb-5" placeholder="Stuttgart, Allemagne" />

              <div className="grid grid-cols-2 gap-5 mb-5">
                <div>
                  <label className="block text-sm font-semibold mb-2">Type de contrat</label>
                  <select value={contrat} onChange={e => setContrat(e.target.value)}
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none bg-white">
                    {["CDI", "CDD", "Formation"].map(c => <option key={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-3">Niveau allemand requis</label>
                  <div className="flex gap-1.5">
                    {NIVEAUX.map(n => (
                      <button key={n} onClick={() => setNiveau(n)}
                        className={`flex-1 py-2.5 rounded-xl border-2 text-xs font-bold transition ${niveau === n ? "bg-[#185FA5] text-white border-[#185FA5]" : "border-gray-200 hover:border-gray-300"}`}>{n}</button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4 mb-6">
                <div>
                  <label className="block text-sm font-semibold mb-2">Expérience (ans)</label>
                  <input type="number" value={expReq} onChange={e => setExpReq(e.target.value)}
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none bg-white" />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-2">Salaire min (€)</label>
                  <input value={salMin} onChange={e => setSalMin(e.target.value)}
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none bg-white" placeholder="2500" />
                </div>
                <div>
                  <label className="block text-sm font-semibold mb-2">Salaire max (€)</label>
                  <input value={salMax} onChange={e => setSalMax(e.target.value)}
                    className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none bg-white" placeholder="3500" />
                </div>
              </div>

              <button onClick={publierOffre} className="w-full py-3.5 bg-[#185FA5] text-white rounded-xl font-semibold hover:bg-[#0C447C] transition text-base">Publier l&apos;offre</button>
            </div>
          </div>
        )}

        {/* ── Profil entreprise ── */}
        {tab === "profil" && entreprise && (
          <div className="max-w-2xl">
            <h1 className="text-2xl font-bold mb-5">Profil entreprise</h1>
            <div className="bg-white rounded-2xl border border-gray-100 p-6">
              <div className="flex items-center gap-4 mb-6 pb-6 border-b border-gray-100">
                <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#E6F1FB] to-blue-100 flex items-center justify-center text-2xl font-bold text-[#185FA5]">{entreprise.nom_entreprise?.charAt(0)}</div>
                <div>
                  <h3 className="font-bold text-xl">{entreprise.nom_entreprise}</h3>
                  <p className="text-sm text-gray-500">📍 {entreprise.localisation}</p>
                  <div className="flex gap-2 mt-2">
                    <span className="bg-green-50 text-green-700 text-xs px-2 py-0.5 rounded-lg font-medium border border-green-200">✓ Vérifiée</span>
                  </div>
                </div>
              </div>

              {/* Code auth */}
              <div className="bg-green-50 border border-green-200 rounded-xl px-5 py-4 mb-6">
                <p className="text-xs text-green-700 font-semibold">Code d&apos;authentification</p>
                <p className="text-2xl font-bold text-green-800 mt-1 tracking-wider">{entreprise.code_auth}</p>
                <p className="text-xs text-green-600 mt-1">Ce code vous identifie de façon unique</p>
              </div>

              {[
                ["Secteur", DOMAINES.find(d => d.id === entreprise.secteur)?.label || entreprise.secteur],
                ["Localisation", entreprise.localisation],
                ["Site web", entreprise.site_web || "—"],
              ].map(([k, v]) => (
                <div key={k} className="flex justify-between py-3 border-b border-gray-50 last:border-0 text-sm">
                  <span className="text-gray-400">{k}</span><span className="font-semibold">{v}</span>
                </div>
              ))}
              {entreprise.description && (
                <div className="mt-4 pt-4 border-t border-gray-100">
                  <p className="text-xs text-gray-400 mb-1">Description</p>
                  <p className="text-sm text-gray-600 leading-relaxed">{entreprise.description}</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* ── Messages ── */}
        {tab === "messages" && (
          <div className="text-center py-20">
            <span className="text-5xl block mb-4">✉️</span>
            <h2 className="text-xl font-bold mb-2">Messagerie</h2>
            <p className="text-gray-400">Acceptez une candidature pour démarrer un échange avec un candidat.</p>
          </div>
        )}
      </main>
    </div>
  );
}