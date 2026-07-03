import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import pool from "@/lib/db";
import { signToken } from "@/lib/jwt";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const { name, email, password, user_type, pays, metier, domaine, niveau_allemand, experience, nom_entreprise, secteur, localisation, description } = body;

  if (!name || !email || !password || !user_type)
    return NextResponse.json({ error: "Champs manquants" }, { status: 400 });

  const conn = await pool.getConnection();
  try {
    const [existing] = await conn.query("SELECT id FROM users WHERE email = ?", [email]) as any;
    if (existing.length)
      return NextResponse.json({ error: "Cet email est déjà utilisé" }, { status: 409 });

    const hash = await bcrypt.hash(password, 12);
    const [result] = await conn.query(
      "INSERT INTO users (name, email, password, user_type) VALUES (?, ?, ?, ?)",
      [name, email, hash, user_type]
    ) as any;
    const userId = result.insertId;

    if (user_type === "candidat") {
      await conn.query(
        "INSERT INTO candidats (user_id, pays, metier, domaine, niveau_allemand, experience, statut_visa) VALUES (?, ?, ?, ?, ?, ?, ?)",
        [userId, pays || "Togo", metier || "", domaine || "sante", niveau_allemand || "B1", parseInt(experience) || 0, "non_commence"]
      );
    } else {
      const code = Math.random().toString(36).substring(2, 10).toUpperCase();
      await conn.query(
        "INSERT INTO entreprises (user_id, nom_entreprise, secteur, localisation, description, code_auth) VALUES (?, ?, ?, ?, ?, ?)",
        [userId, nom_entreprise || name, secteur || "sante", localisation || "", description || "", code]
      );
    }

    const token = signToken({ id: userId, email, user_type, name });
    const res = NextResponse.json({ user: { id: userId, name, email, user_type } });
    res.cookies.set("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 7 * 24 * 60 * 60,
      path: "/",
    });
    return res;
  } finally {
    conn.release();
  }
}
