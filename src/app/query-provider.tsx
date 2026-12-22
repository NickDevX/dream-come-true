"use client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { type ReactNode, useState } from "react";

import { SavedSync } from "@/components/dreams/SavedSync";
import { useSessionRefresh } from "@/hooks/useSessionRefresh";

export function QueryProvider({ children }: { children: ReactNode }) {
  useSessionRefresh();
  const [client] = useState(() => new QueryClient());
  return (
    <QueryClientProvider client={client}>
      <SavedSync />
      {children}
    </QueryClientProvider>
  );
}
