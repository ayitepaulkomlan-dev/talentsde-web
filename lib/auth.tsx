"use client";
import { createContext, useContext } from "react";

export interface User {
  id: number;
  name: string;
  email: string;
  user_type: "candidat" | "entreprise";
}

interface AuthCtx {
  user: User | null;
  profile: User | null;
  loading: boolean;
  signOut: () => Promise<void>;
}

export const AuthContext = createContext<AuthCtx>({
  user: null,
  profile: null,
  loading: true,
  signOut: async () => {},
});

export const useAuth = () => useContext(AuthContext);
