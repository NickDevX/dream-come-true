"use client";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { syncSavedDreams } from "@/hooks/useSavedDreams";
import { useAuthStore } from "@/lib/useAuthStore";
export function SavedSync() {
  const { session, generation } = useAuthStore();
  const client = useQueryClient();
  const sync = useQuery({
    queryKey: ["sync-saved", generation],
    enabled: !!session,
    staleTime: Infinity,
    gcTime: 0,
    retry: false,
    queryFn: async ({ signal }) => {
      const result = await syncSavedDreams(signal);
      if (result.changed)
        await client.invalidateQueries({ queryKey: ["dreams", generation] });
      return result;
    },
  });
  if (!session || (!sync.isError && !sync.data?.failed)) return null;
  return (
    <p role="alert" className="bg-honey/20 p-3 text-center">
      Не всі збережені мрії вдалося перенести.{" "}
      <button
        type="button"
        className="underline"
        disabled={sync.isFetching}
        onClick={() => sync.refetch()}
      >
        Повторити
      </button>
    </p>
  );
}
