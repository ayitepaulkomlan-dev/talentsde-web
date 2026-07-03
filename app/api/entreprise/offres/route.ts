import { NextRequest, NextResponse } from "next/server";
import { verifyToken } from "@/lib/jwt";
import pool from "@/lib/db";

export async function POST(req: NextRequest) {
  const token = req.cookies.get("token")?.value;
  if (!token) return NextResponse.json({ error: "Non connecté" }, { status: 401 });
  const payload = verifyToken(token);
  if (!payload || payload.user_type !== "entreprise")
    return NextResponse.json({ error: "Accès refusé" }, { status: 403 });

  const body = await req.json();
  const { titre, description, domaine, localisation, type_contrat, niveau_allemand_requis, experience_requise, salaire_min, salaire_max } = body;
  if (!titre || !description || !localisation)
    return NextResponse.json({ error: "Champs obligatoires manquants" }, { status: 400 });

  const conn = await pool.getConnection();
  try {
    const [eRows] = await conn.query("SELECT id FROM entreprises WHERE user_id = ?", [payload.id]) as any;
    if (!eRows.length) return NextResponse.json({ error: "Entreprise introuvable" }, { status: 404 });

    await conn.query(
      "INSERT INTO offres (entreprise_id, titre, description, domaine, localisation, type_contrat, niveau_allemand_requis, experience_requise, salaire_min, salaire_max, active) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)",
      [eRows[0].id, titre, description, domaine || "sante", localisation, type_contrat || "CDI", niveau_allemand_requis || "B1", parseInt(experience_requise) || 0, salaire_min || null, salaire_max || null]
    );
    return NextResponse.json({ ok: true });
  } finally {
    conn.release();
  }
}
