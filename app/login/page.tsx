"use client";
import { useState } from "react";
import { supabase } from "@/lib/supabase";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function Login() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    const { data, error: err } = await supabase.auth.signInWithPassword({ email, password });
    if (err) { setError(err.message); setLoading(false); return; }
    if (data.user) {
      const { data: profile } = await supabase.from("profiles").select("user_type").eq("id", data.user.id).single();
      router.push(profile?.user_type === "entreprise" ? "/entreprise" : "/candidat");
    }
  };

  return (
    <div className="min-h-screen flex">
      <div className="hidden lg:flex lg:w-[45%] bg-gradient-to-br from-[#185FA5] to-[#0C447C] text-white flex-col justify-between p-12">
        <Link href="/" className="text-2xl font-bold">Talents<span className="text-blue-200">DE</span></Link>
        <div>
          <h1 className="text-4xl font-bold leading-tight mb-4">Bienvenue sur<br/>TalentsDe</h1>
          <p className="text-blue-200 text-lg leading-relaxed mb-10">La plateforme qui connecte les talents africains aux entreprises allemandes.</p>
          <div className="space-y-4">
            {[["240+","Offres actives"],["1 200+","Candidats inscrits"],["85+","Entreprises partenaires"],["4","Pays présents"]].map(([n,l])=>(
              <div key={l} className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-white/10 flex items-center justify-center text-sm font-bold">{n}</div>
                <span className="text-blue-100">{l}</span>
              </div>
            ))}
          </div>
        </div>
        <p className="text-blue-300 text-xs">© 2025 TalentsDe — Togo · Bénin · Afrique</p>
      </div>

      <div className="flex-1 flex items-center justify-center px-6 bg-[#F8F8F6]">
        <div className="w-full max-w-md">
          <Link href="/" className="text-2xl font-bold mb-2 block lg:hidden">Talents<span className="text-[#185FA5]">DE</span></Link>
          <h1 className="text-3xl font-bold mb-2">Connexion</h1>
          <p className="text-gray-500 mb-8">Connectez-vous à votre espace TalentsDe</p>

          {error && <div className="bg-red-50 border border-red-200 text-red-700 text-sm rounded-xl p-3 mb-4">{error}</div>}

          <form onSubmit={handleLogin} className="space-y-5">
            <div>
              <label className="block text-sm font-semibold mb-2">Email</label>
              <input type="email" value={email} onChange={e=>setEmail(e.target.value)} required
                className="w-full border border-gray-200 rounded-xl px-4 py-3.5 text-sm outline-none focus:border-[#185FA5] focus:ring-2 focus:ring-blue-100 transition bg-white" placeholder="votre@email.com" />
            </div>
            <div>
              <label className="block text-sm font-semibold mb-2">Mot de passe</label>
              <input type="password" value={password} onChange={e=>setPassword(e.target.value)} required
                className="w-full border border-gray-200 rounded-xl px-4 py-3.5 text-sm outline-none focus:border-[#185FA5] focus:ring-2 focus:ring-blue-100 transition bg-white" placeholder="••••••••" />
            </div>
            <button type="submit" disabled={loading}
              className="w-full py-3.5 bg-[#185FA5] text-white rounded-xl font-semibold hover:bg-[#0C447C] disabled:bg-gray-300 transition shadow-lg shadow-blue-200/30 text-base">
              {loading ? "Connexion..." : "Se connecter"}
            </button>
          </form>

          <p className="text-center text-sm text-gray-500 mt-8">
            Pas encore de compte ? <Link href="/signup" className="text-[#185FA5] font-semibold hover:underline">S&apos;inscrire</Link>
          </p>
        </div>
      </div>
    </div>
  );
}