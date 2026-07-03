import { NextRequest, NextResponse } from "next/server";
import { verifyToken } from "@/lib/jwt";
import pool from "@/lib/db";

export async function GET(req: NextRequest) {
  const token = req.cookies.get("token")?.value;
  if (!token) return NextResponse.json({ error: "Non connecté" }, { status: 401 });
  const payload = verifyToken(token);
  if (!payload || payload.user_type !== "entreprise")
    return NextResponse.json({ error: "Accès refusé" }, { status: 403 });

  const conn = await pool.getConnection();
  try {
    const [eRows] = await conn.query("SELECT * FROM entreprises WHERE user_id = ?", [payload.id]) as any;
    const entreprise = eRows[0] || null;
    if (!entreprise) return NextResponse.json({ entreprise: null, offres: [], candidatures: [] });

    const [offres] = await conn.query(
      "SELECT * FROM offres WHERE entreprise_id = ? ORDER BY created_at DESC",
      [entreprise.id]
    ) as any;

    const offreIds: number[] = offres.map((o: any) => o.id);
    let candidatures: any[] = [];
    if (offreIds.length) {
      const placeholders = offreIds.map(() => "?").join(",");
      const [cands] = await conn.query(
        `SELECT ca.*,
                o.titre AS offre_titre,
                c.id AS cand_id, c.metier, c.experience, c.niveau_allemand, c.pays, c.domaine, c.cv_url, c.preuve_url,
                u.name AS candidat_name, u.email AS candidat_email
         FROM candidatures ca
         JOIN offres o ON o.id = ca.offre_id
         JOIN candidats c ON c.id = ca.candidat_id
         JOIN users u ON u.id = c.user_id
         WHERE ca.offre_id IN (${placeholders})
         ORDER BY ca.created_at DESC`,
        offreIds
      ) as any;

      candidatures = cands.map((c: any) => ({
        ...c,
        offre: { titre: c.offre_titre },
        candidat: {
          id: c.cand_id, metier: c.metier, experience: c.experience,
          niveau_allemand: c.niveau_allemand, pays: c.pays, domaine: c.domaine,
          cv_url: c.cv_url, preuve_url: c.preuve_url,
          profile: { name: c.candidat_name, email: c.candidat_email },
        },
      }));
    }

    return NextResponse.json({ entreprise, offres, candidatures });
  } finally {
    conn.release();
  }
}
