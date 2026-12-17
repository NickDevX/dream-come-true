"use client";
type Session = { access: string; refresh: string };
let session: Session | null = null;
export function saveSession(tokens: Session | null) {
  session = tokens;
}
export function getSession() {
  return session;
}
