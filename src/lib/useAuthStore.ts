import { create } from "zustand";
import type { Tokens } from "@/schemas/auth-schema";

type AuthState = { session: Tokens | null | undefined; generation: number };

export const useAuthStore = create<AuthState>(() => ({
  session: undefined,
  generation: 0,
}));

export function useSession() {
  return useAuthStore((state) => state.session);
}

export function getSession() {
  return useAuthStore.getState().session;
}

export function saveSession(session: Tokens | null) {
  useAuthStore.setState((state) => ({
    session,
    generation: state.generation + 1,
  }));
}
