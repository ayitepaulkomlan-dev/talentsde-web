import { NextRequest, NextResponse } from "next/server";
import { verifyToken } from "@/lib/jwt";
import pool from "@/lib/db";

export async function GET(req: NextRequest) {
  const token = req.cookies.get("token")?.value;
  if (!token) return NextResponse.json({ error: "Non connecté" }, { status: 401 });
  const payload = verifyToken(token);
  if (!payload || payload.user_type !== "candidat")
    return NextResponse.json({ error: "Accès refusé" }, { status: 403 });

  const conn = await pool.getConnection();
  try {
    const [cRows] = await conn.query("SELECT * FROM candidats WHERE user_id = ?", [payload.id]) as any;
    const candidat = cRows[0] || null;
    if (candidat && candidat.competences) {
      try { candidat.competences = JSON.parse(candidat.competences); } catch { candidat.competences = []; }
    }

    const [offres] = await conn.query(
      `SELECT o.*, e.nom_entreprise, e.localisation AS ent_loc
       FROM offres o
       JOIN entreprises e ON e.id = o.entreprise_id
       WHERE o.active = 1
       ORDER BY o.created_at DESC
       LIMIT 50`
    ) as any;

    const offresFormatted = offres.map((o: any) => ({
      ...o,
      entreprise: { nom_entreprise: o.nom_entreprise, localisation: o.ent_loc },
    }));

    let candidatures: any[] = [];
    if (candidat) {
      const [cands] = await conn.query(
        `SELECT ca.*,
                o.titre AS offre_titre, o.localisation AS offre_loc,
                e.nom_entreprise
         FROM candidatures ca
         JOIN offres o ON o.id = ca.offre_id
         JOIN entreprises e ON e.id = o.entreprise_id
         WHERE ca.candidat_id = ?
         ORDER BY ca.created_at DESC`,
        [candidat.id]
      ) as any;
      candidatures = cands.map((c: any) => ({
        ...c,
        offre: { titre: c.offre_titre, localisation: c.offre_loc, entreprise: { nom_entreprise: c.nom_entreprise } },
      }));
    }

    return NextResponse.json({ candidat, offres: offresFormatted, candidatures });
  } finally {
    conn.release();
  }
}
