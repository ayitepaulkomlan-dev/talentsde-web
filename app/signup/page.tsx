"use client";
import { useState } from "react";
import { supabase } from "@/lib/supabase";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense } from "react";

const DOMAINES = [
  { id: "sante", label: "Santé", icon: "🏥" },
  { id: "technique", label: "Technique", icon: "🔧" },
  { id: "it", label: "IT", icon: "💻" },
  { id: "gastronomie", label: "Gastronomie", icon: "🍽️" },
];
const NIVEAUX = ["A1","A2","B1","B2","C1","C2"];
const PAYS = ["Togo","Bénin","Côte d'Ivoire","Sénégal","Cameroun","Autre"];

function SignupForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [step, setStep] = useState(1);
  const [userType, setUserType] = useState(params.get("type") || "candidat");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [pays, setPays] = useState("Togo");

  const [metier, setMetier] = useState("");
  const [domaine, setDomaine] = useState(params.get("domaine") || "sante");
  const [niveauAllemand, setNiveauAllemand] = useState("B1");
  const [experience, setExperience] = useState("0");

  const [nomEntreprise, setNomEntreprise] = useState("");
  const [secteur, setSecteur] = useState("sante");
  const [localisation, setLocalisation] = useState("");
  const [description, setDescription] = useState("");

  const handleSubmit = async () => {
    setError("");
    setLoading(true);
    try {
      const { data: authData, error: authErr } = await supabase.auth.signUp({
        email, password,
        options: { data: { name, user_type: userType } },
      });
      if (authErr) throw authErr;
      if (!authData.user) throw new Error("Erreur création compte");
      const userId = authData.user.id;
      await new Promise(r => setTimeout(r, 1500));

      if (userType === "candidat") {
        const { error } = await supabase.from("candidats").insert({
          user_id: userId, pays, metier, domaine,
          niveau_allemand: niveauAllemand,
          experience: parseInt(experience) || 0,
          statut_visa: "non_commence",
        });
        if (error) throw error;
        router.push("/candidat");
      } else {
        const { error } = await supabase.from("entreprises").insert({
          user_id: userId, nom_entreprise: nomEntreprise,
          secteur, localisation, description,
        });
        if (error) throw error;
        router.push("/entreprise");
      }
    } catch (err: any) {
      setError(err.message);
      setLoading(false);
    }
  };

  const stepLabels = ["Type de compte","Profil","Pack & paiement","Confirmation"];

  return (
    <div className="min-h-screen bg-[#F8F8F6]">
      {/* Header */}
      <nav className="bg-white border-b border-gray-100 px-6 py-3 flex justify-between items-center">
        <Link href="/" className="text-xl font-bold">Talents<span className="text-[#185FA5]">DE</span></Link>
        <p className="text-sm text-gray-500">Déjà inscrit ? <Link href="/login" className="text-[#185FA5] font-semibold">Connexion</Link></p>
      </nav>

      <div className="max-w-xl mx-auto px-6 py-10">
        {/* Step bar */}
        <div className="flex items-center mb-10">
          {[1,2,3,4].map((s,i)=>(
            <div key={s} className="flex items-center flex-1">
              <div className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold transition-all ${s<step?"bg-[#3B6D11] text-white":s===step?"bg-[#185FA5] text-white":"bg-gray-200 text-gray-500"}`}>
                {s<step?"✓":s}
              </div>
              {i<3 && <div className={`flex-1 h-0.5 mx-2 transition-all ${s<step?"bg-[#3B6D11]":"bg-gray-200"}`}/>}
            </div>
          ))}
        </div>

        {error && <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl p-3 mb-6">{error}</div>}

        {/* Step 1 */}
        {step===1 && (
          <div className="bg-white rounded-2xl border border-gray-100 p-8">
            <h1 className="text-2xl font-bold mb-2">Créez votre compte</h1>
            <p className="text-gray-500 text-sm mb-8">Choisissez votre profil pour personnaliser votre expérience sur la plateforme.</p>

            <div className="grid grid-cols-2 gap-4 mb-8">
              {(["candidat","entreprise"] as const).map(t=>(
                <button key={t} onClick={()=>setUserType(t)}
                  className={`p-6 rounded-2xl border-2 text-center transition-all hover:shadow-md ${userType===t?"border-[#185FA5] bg-[#E6F1FB]":"border-gray-200 hover:border-gray-300"}`}>
                  <span className="text-3xl block mb-3">{t==="candidat"?"🎓":"🏢"}</span>
                  <span className="font-bold block mb-1">{t==="candidat"?"Je suis candidat":"Je suis une entreprise"}</span>
                  <span className="text-xs text-gray-500">{t==="candidat"?"Je cherche une formation ou un emploi en Allemagne":"Je recrute des talents africains qualifiés"}</span>
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 gap-4 mb-4">
              <div><label className="block text-sm font-semibold mb-2">Prénom <span className="text-[#D85A30]">*</span></label>
              <input value={name.split(" ")[0]||""} onChange={e=>setName(e.target.value+(name.split(" ").slice(1).length?" "+name.split(" ").slice(1).join(" "):""))}
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-[#185FA5] bg-white" placeholder="Kofi" /></div>
              <div><label className="block text-sm font-semibold mb-2">Nom <span className="text-[#D85A30]">*</span></label>
              <input onChange={e=>setName((name.split(" ")[0]||"")+" "+e.target.value)}
                className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-[#185FA5] bg-white" placeholder="Amekudzi" /></div>
            </div>

            <label className="block text-sm font-semibold mb-2">Email <span className="text-[#D85A30]">*</span></label>
            <input type="email" value={email} onChange={e=>setEmail(e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-[#185FA5] bg-white mb-4" placeholder="kofi@example.com" />

            <label className="block text-sm font-semibold mb-2">Mot de passe <span className="text-[#D85A30]">*</span></label>
            <input type="password" value={password} onChange={e=>setPassword(e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-[#185FA5] bg-white mb-4" placeholder="8 caractères minimum" />

            <label className="block text-sm font-semibold mb-2">Pays de résidence <span className="text-[#D85A30]">*</span></label>
            <select value={pays} onChange={e=>setPays(e.target.value)}
              className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none bg-white mb-6">
              {PAYS.map(p=><option key={p}>{p}</option>)}
            </select>

            <button onClick={()=>{if(!name||!email||!password){setError("Tous les champs sont obligatoires.");return;}setError("");setStep(2);}}
              className="w-full py-3.5 bg-[#185FA5] text-white rounded-xl font-semibold hover:bg-[#0C447C] transition text-base">Continuer →</button>
          </div>
        )}

        {/* Step 2 */}
        {step===2 && (
          <div className="bg-white rounded-2xl border border-gray-100 p-8">
            <h1 className="text-2xl font-bold mb-2">{userType==="candidat"?"Votre profil candidat":"Votre profil entreprise"}</h1>
            <p className="text-gray-500 text-sm mb-8">Ces informations permettent {userType==="candidat"?"aux entreprises de vous trouver":"aux candidats de vous connaître"}.</p>

            {userType==="candidat" ? (
              <>
                <div className="mb-6">
                  <label className="block text-sm font-semibold mb-3">Domaine <span className="text-[#D85A30]">*</span></label>
                  <div className="grid grid-cols-2 gap-3">
                    {DOMAINES.map(d=>(
                      <button key={d.id} onClick={()=>setDomaine(d.id)}
                        className={`flex items-center gap-3 px-4 py-3 rounded-xl border-2 text-sm transition ${domaine===d.id?"border-[#185FA5] bg-[#E6F1FB] font-semibold":"border-gray-200 hover:border-gray-300"}`}>
                        <span className="text-xl">{d.icon}</span>{d.label}
                      </button>
                    ))}
                  </div>
                </div>

                <label className="block text-sm font-semibold mb-2">Métier <span className="text-[#D85A30]">*</span></label>
                <input value={metier} onChange={e=>setMetier(e.target.value)}
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-[#185FA5] bg-white mb-4" placeholder="Infirmier, Cuisinier, Développeur..." />

                <label className="block text-sm font-semibold mb-2">Années d&apos;expérience <span className="text-[#D85A30]">*</span></label>
                <input type="number" value={experience} onChange={e=>setExperience(e.target.value)}
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-[#185FA5] bg-white mb-4" />

                <label className="block text-sm font-semibold mb-3">Niveau d&apos;allemand <span className="text-[#D85A30]">*</span></label>
                <div className="flex gap-2 mb-6">
                  {NIVEAUX.map(n=>(
                    <button key={n} onClick={()=>setNiveauAllemand(n)}
                      className={`flex-1 py-3 rounded-xl border-2 text-sm font-bold transition ${niveauAllemand===n?"bg-[#185FA5] text-white border-[#185FA5]":"border-gray-200 hover:border-gray-300"}`}>{n}</button>
                  ))}
                </div>
              </>
            ) : (
              <>
                <label className="block text-sm font-semibold mb-2">Nom de l&apos;entreprise <span className="text-[#D85A30]">*</span></label>
                <input value={nomEntreprise} onChange={e=>setNomEntreprise(e.target.value)}
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-[#185FA5] bg-white mb-4" placeholder="Klinikum Stuttgart GmbH" />

                <label className="block text-sm font-semibold mb-3">Secteur <span className="text-[#D85A30]">*</span></label>
                <div className="grid grid-cols-2 gap-3 mb-4">
                  {DOMAINES.map(d=>(
                    <button key={d.id} onClick={()=>setSecteur(d.id)}
                      className={`flex items-center gap-3 px-4 py-3 rounded-xl border-2 text-sm transition ${secteur===d.id?"border-[#185FA5] bg-[#E6F1FB] font-semibold":"border-gray-200"}`}>
                      <span className="text-xl">{d.icon}</span>{d.label}
                    </button>
                  ))}
                </div>

                <label className="block text-sm font-semibold mb-2">Localisation <span className="text-[#D85A30]">*</span></label>
                <input value={localisation} onChange={e=>setLocalisation(e.target.value)}
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-[#185FA5] bg-white mb-4" placeholder="Stuttgart, Allemagne" />

                <label className="block text-sm font-semibold mb-2">Description</label>
                <textarea value={description} onChange={e=>setDescription(e.target.value)} rows={3}
                  className="w-full border border-gray-200 rounded-xl px-4 py-3 text-sm outline-none focus:border-[#185FA5] bg-white mb-4" placeholder="Décrivez votre entreprise..." />
              </>
            )}

            <div className="flex gap-3">
              <button onClick={()=>setStep(1)} className="flex-1 py-3.5 border-2 border-gray-200 rounded-xl font-semibold hover:bg-gray-50 transition">← Retour</button>
              <button onClick={()=>setStep(3)} className="flex-1 py-3.5 bg-[#185FA5] text-white rounded-xl font-semibold hover:bg-[#0C447C] transition">Continuer →</button>
            </div>
          </div>
        )}

        {/* Step 3 — Packs */}
        {step===3 && (
          <div className="bg-white rounded-2xl border border-gray-100 p-8">
            <h1 className="text-2xl font-bold mb-2">Choisissez votre pack</h1>
            <p className="text-gray-500 text-sm mb-8">Paiement sécurisé, résiliable à tout moment.</p>

            <div className="space-y-3 mb-6">
              {[
                { id:"essentiel", name:"Essentiel", price:"15€ / mois", desc:"Accès offres, profil, messagerie, suivi", featured:false },
                { id:"pro", name:"Pro", price:"35€ / mois", desc:"Tout Essentiel + aide visa, suivi contrat, CV optimisé", featured:true },
                { id:"premium", name:"Premium", price:"120€ unique", desc:"Tout Pro + vol, logement, accueil, installation", featured:false },
              ].map(p=>(
                <div key={p.id} className={`p-5 rounded-2xl border-2 cursor-pointer transition hover:shadow-md ${p.featured?"border-[#185FA5] bg-[#E6F1FB]":"border-gray-200 hover:border-gray-300"}`}>
                  <div className="flex justify-between items-center">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold">{p.name}</span>
                        {p.featured && <span className="bg-[#185FA5] text-white text-xs px-2 py-0.5 rounded-full font-medium">Le plus choisi</span>}
                      </div>
                      <p className="text-sm text-gray-500 mt-1">{p.desc}</p>
                    </div>
                    <span className="text-lg font-bold text-[#185FA5]">{p.price}</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="flex gap-3">
              <button onClick={()=>setStep(2)} className="flex-1 py-3.5 border-2 border-gray-200 rounded-xl font-semibold hover:bg-gray-50 transition">← Retour</button>
              <button onClick={()=>setStep(4)} className="flex-1 py-3.5 bg-[#185FA5] text-white rounded-xl font-semibold hover:bg-[#0C447C] transition">Continuer →</button>
            </div>
          </div>
        )}

        {/* Step 4 — Confirmation */}
        {step===4 && (
          <div className="bg-white rounded-2xl border border-gray-100 p-8">
            <h1 className="text-2xl font-bold mb-2">Confirmation</h1>
            <p className="text-gray-500 text-sm mb-6">Vérifiez vos informations avant de créer votre compte</p>

            <div className="bg-[#F8F8F6] rounded-xl p-5 mb-6">
              <h3 className="text-sm font-bold mb-4">Récapitulatif</h3>
              {[
                ["Type", userType==="candidat"?"Candidat":"Entreprise"],
                ["Nom", name], ["Email", email],
                ...(userType==="candidat"
                  ? [["Métier",metier],["Domaine",domaine],["Allemand",niveauAllemand],["Expérience",experience+" ans"],["Pays",pays]]
                  : [["Entreprise",nomEntreprise],["Secteur",secteur],["Localisation",localisation]]
                ),
              ].map(([k,v])=>(
                <div key={k} className="flex justify-between py-2.5 border-b border-gray-200 last:border-0 text-sm">
                  <span className="text-gray-500">{k}</span><span className="font-semibold">{v}</span>
                </div>
              ))}
            </div>

            <div className="bg-[#E6F1FB] rounded-xl p-4 mb-6 text-sm text-[#0C447C]">
              En créant votre compte, vous acceptez les conditions d&apos;utilisation et la politique de confidentialité de TalentsDe.
            </div>

            <div className="flex gap-3">
              <button onClick={()=>setStep(3)} className="flex-1 py-3.5 border-2 border-gray-200 rounded-xl font-semibold hover:bg-gray-50 transition">← Retour</button>
              <button onClick={handleSubmit} disabled={loading}
                className="flex-1 py-3.5 bg-[#185FA5] text-white rounded-xl font-semibold hover:bg-[#0C447C] disabled:bg-gray-300 transition text-base">
                {loading?"Création...":"Créer le compte"}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function SignupPage() {
  return <Suspense fallback={<div className="min-h-screen flex items-center justify-center"><p>Chargement...</p></div>}><SignupForm /></Suspense>;
}