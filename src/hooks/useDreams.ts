"use client";
import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/apiClient";
import type {
  CancellationRequest,
  Detail,
  Dream,
  EditableDream,
  MyDream,
  Page,
  Reservation,
} from "@/lib/dreams";
import { useAuthStore } from "@/lib/useAuthStore";

const fundingRefreshMs = 60_000;

export function useDream<T extends Detail | EditableDream>(
  path: string,
  privateOnly = false,
) {
  const { generation, session } = useAuthStore();

  return useQuery({
    queryKey: ["dreams", generation, path],
    enabled: !!path && (privateOnly ? !!session : session !== undefined),
    retry: false,
    gcTime: 0,
    queryFn: ({ signal }) => apiClient<T>(path, { signal, cache: "no-store" }),
    refetchInterval: ({ state: { data } }) =>
      data && "fundraising" in data && data.fundraising?.is_active
        ? fundingRefreshMs
        : false,
  });
}

export function useDreamPages<
  T extends Dream | MyDream | Reservation | CancellationRequest,
>(path: string, enabled = true, ids?: string[]) {
  const { generation, session } = useAuthStore();

  return useInfiniteQuery({
    queryKey: ["dreams", generation, "pages", path, ids],
    enabled: enabled && session !== undefined,
    initialPageParam: 1,
    retry: false,
    gcTime: 0,
    queryFn: async ({ pageParam, signal }) => {
      const page = await apiClient<Page<T>>(
        ids
          ? path +
              "?quantity=100&ids=" +
              ids.slice((pageParam - 1) * 100, pageParam * 100).join(",")
          : `${path + (path.includes("?") ? "&" : "?")}page=${pageParam}`,
        { signal, cache: "no-store" },
      );
      if (!Array.isArray(page?.results)) {
        throw new Error("Invalid dreams page");
      }
      return page;
    },

    refetchInterval: ({ state: { data } }) =>
      data?.pages.some((page) =>
        page.results.some(
          (dream) => "fundraising" in dream && dream.fundraising?.is_active,
        ),
      )
        ? fundingRefreshMs
        : false,
    getNextPageParam: (last, pages) =>
      (ids ? pages.length * 100 < ids.length : last.next)
        ? pages.length + 1
        : undefined,
  });
}
