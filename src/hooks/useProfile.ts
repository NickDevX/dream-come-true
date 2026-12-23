"use client";
import { useQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/apiClient";
import { apiRoutes } from "@/lib/routes";
import { useAuthStore, useSession } from "@/lib/useAuthStore";

export type Profile = {
  id: number;
  fullName: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  birthDate: string | null;
  recipientCategory: string;
  region: string;
  city: string;
  novaPostBranchId: number | null;
  novaPostBranchName: string;
  bio: string;
  avatar: string | null;
  isEmailVerified: boolean;
  isComplete: boolean;
  canSubmitWish: boolean;
  isStaff: boolean;
};

export function useProfile() {
  const session = useSession();
  const generation = useAuthStore((state) => state.generation);

  return useQuery<Profile>({
    queryKey: ["me", generation],
    enabled: Boolean(session),
    gcTime: 0,
    staleTime: (query) => (query.state.data?.canSubmitWish ? 30000 : 0),
    retry: false,
    queryFn: ({ signal }) =>
      apiClient<Profile>(apiRoutes.me, { signal, cache: "no-store" }),
  });
}
