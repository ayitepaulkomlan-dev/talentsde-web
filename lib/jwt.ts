import jwt from "jsonwebtoken";

export interface TokenPayload {
  id: number;
  email: string;
  user_type: "candidat" | "entreprise";
  name: string;
}

const SECRET = process.env.JWT_SECRET!;

export function signToken(payload: TokenPayload): string {
  return jwt.sign(payload, SECRET, { expiresIn: "7d" });
}

export function verifyToken(token: string): TokenPayload | null {
  try {
    return jwt.verify(token, SECRET) as TokenPayload;
  } catch {
    return null;
  }
}
