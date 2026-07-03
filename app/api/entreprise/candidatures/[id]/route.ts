import { NextRequest, NextResponse } from "next/server";
import { verifyToken } from "@/lib/jwt";
import pool from "@/lib/db";

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  const token = req.cookies.get("token")?.value;
  if (!token) return NextResponse.json({ error: "Non connecté" }, { status: 401 });
  const payload = verifyToken(token);
  if (!payload || payload.user_type !== "entreprise")
    return NextResponse.json({ error: "Accès refusé" }, { status: 403 });

  const { statut } = await req.json();
  const { id } = await params;
  const conn = await pool.getConnection();
  try {
    await conn.query("UPDATE candidatures SET statut = ?, updated_at = NOW() WHERE id = ?", [statut, id]);
    return NextResponse.json({ ok: true });
  } finally {
    conn.release();
  }
}
