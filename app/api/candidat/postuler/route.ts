import { NextRequest, NextResponse } from "next/server";
import { verifyToken } from "@/lib/jwt";
import pool from "@/lib/db";

export async function POST(req: NextRequest) {
  const token = req.cookies.get("token")?.value;
  if (!token) return NextResponse.json({ error: "Non connecté" }, { status: 401 });
  const payload = verifyToken(token);
  if (!payload || payload.user_type !== "candidat")
    return NextResponse.json({ error: "Accès refusé" }, { status: 403 });

  const { offre_id } = await req.json();
  const conn = await pool.getConnection();
  try {
    const [cRows] = await conn.query("SELECT id FROM candidats WHERE user_id = ?", [payload.id]) as any;
    if (!cRows.length) return NextResponse.json({ error: "Profil candidat introuvable" }, { status: 404 });
    const candidatId = cRows[0].id;

    const [existing] = await conn.query(
      "SELECT id FROM candidatures WHERE candidat_id = ? AND offre_id = ?",
      [candidatId, offre_id]
    ) as any;
    if (existing.length) return NextResponse.json({ error: "Déjà postulé" }, { status: 409 });

    await conn.query(
      "INSERT INTO candidatures (candidat_id, offre_id, statut) VALUES (?, ?, ?)",
      [candidatId, offre_id, "soumise"]
    );
    return NextResponse.json({ ok: true });
  } finally {
    conn.release();
  }
}
