"use client";
import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { apiClient } from "@/lib/apiClient";
import type { Page } from "@/lib/dreams";
import { useAuthStore } from "@/lib/useAuthStore";

export function useDream<T>(path: string, privateOnly = false) {
  const { generation, session } = useAuthStore();

  return useQuery({
    queryKey: ["dreams", generation, path],
    enabled: !!path && (privateOnly ? !!session : session !== undefined),
    retry: false,
    gcTime: 0,
    queryFn: ({ signal }) => apiClient<T>(path, { signal, cache: "no-store" }),
  });
}

export function useDreamPages<T>(path: string, enabled = true, ids?: string[]) {
  const { generation, session } = useAuthStore();

  return useInfiniteQuery({
    queryKey: ["dreams", generation, "pages", path, ids],
    enabled: enabled && session !== undefined,
    initialPageParam: 1,
    retry: false,
    gcTime: 0,
    queryFn: ({ pageParam, signal }) =>
      apiClient<Page<T>>(
        ids
          ? path +
              "?quantity=100&ids=" +
              ids.slice((pageParam - 1) * 100, pageParam * 100).join(",")
          : `${path + (path.includes("?") ? "&" : "?")}page=${pageParam}`,
        { signal, cache: "no-store" },
      ),
    getNextPageParam: (last, pages) =>
      (ids ? pages.length * 100 < ids.length : last.next)
        ? pages.length + 1
        : undefined,
  });
}
