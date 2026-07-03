import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import pool from "@/lib/db";
import { signToken } from "@/lib/jwt";

export async function POST(req: NextRequest) {
  const { email, password } = await req.json();
  if (!email || !password)
    return NextResponse.json({ error: "Champs manquants" }, { status: 400 });

  const conn = await pool.getConnection();
  try {
    const [rows] = await conn.query("SELECT * FROM users WHERE email = ?", [email]) as any;
    if (!rows.length)
      return NextResponse.json({ error: "Email ou mot de passe incorrect" }, { status: 401 });

    const u = rows[0];
    const ok = await bcrypt.compare(password, u.password);
    if (!ok)
      return NextResponse.json({ error: "Email ou mot de passe incorrect" }, { status: 401 });

    const token = signToken({ id: u.id, email: u.email, user_type: u.user_type, name: u.name });
    const res = NextResponse.json({ user: { id: u.id, name: u.name, email: u.email, user_type: u.user_type } });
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
