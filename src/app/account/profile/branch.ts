import { apiClient } from "@/lib/apiClient";
import { apiRoutes } from "@/lib/routes";

export type Branch = {
  id: number;
  cityId: number;
  city: string;
  region: string;
  number: string;
  address: string;
  label: string;
};

export function normalizeCity(city: string) {
  return city
    .trim()
    .toLowerCase()
    .replace(/['’ʼ`]/g, "")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .trim();
}

export function searchBranches(search: string, signal?: AbortSignal) {
  const query = encodeURIComponent(search.trim().slice(0, 100));
  return apiClient<Branch[]>(`${apiRoutes.branches}?search=${query}`, {
    signal,
  });
}

export function uniqueCities(branches: Branch[]) {
  const seen = new Set<number>();
  return branches.filter((branch) => {
    if (seen.has(branch.cityId)) return false;
    seen.add(branch.cityId);
    return true;
  });
}

export async function resolveBranch(city: string, number: string) {
  const trimmedCity = city.trim();
  const trimmedNumber = number.trim();
  const results = await searchBranches(`${trimmedCity} ${trimmedNumber}`);
  const normalizedCity = normalizeCity(trimmedCity);
  const matches = results.filter(
    (item) =>
      item.number === trimmedNumber &&
      normalizeCity(item.city) === normalizedCity,
  );
  return matches.length === 1 ? matches[0] : undefined;
}
