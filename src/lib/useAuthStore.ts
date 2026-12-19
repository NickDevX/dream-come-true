import { create } from "zustand";
import type { Tokens } from "@/schemas/auth-schema";

type AuthState = { session: Tokens | null };

export const useAuthStore = create<AuthState>(() => ({ session: null }));

export function useSession() {
  return useAuthStore((state) => state.session);
}

export function getSession() {
  return useAuthStore.getState().session;
}

export function saveSession(session: Tokens | null) {
  useAuthStore.setState({ session });
}
