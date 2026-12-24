import type { Profile } from "@/hooks/useProfile";
import type { Branch } from "./branch";

export const fields = [
  ["firstName", "Ім’я", "text"],
  ["lastName", "Прізвище", "text"],
  ["email", "Електронна пошта", "email"],
  ["phone", "Телефон", "tel"],
  ["birthDate", "Дата народження", "date"],
  ["recipientCategory", "Категорія отримувача", "recipientCategories"],
  ["region", "Область • необов’язково", "regions"],
  ["city", "Населений пункт", "text"],
  ["branchNumber", "Номер відділення Нової пошти", "text"],
  ["bio", "Про себе • необов’язково", "textarea"],
] as const;

const required = [
  "firstName",
  "lastName",
  "phone",
  "birthDate",
  "recipientCategory",
] as const;
export function profileProgress(
  values: Partial<Values>,
  hasBranch?: boolean | number | null,
) {
  const missing = fields
    .filter(
      ([key]) => required.some((name) => name === key) && !values[key]?.trim(),
    )
    .map(([, label]): string => label);
  if (!hasBranch) missing.push("Номер відділення Нової пошти");
  const total = required.length + 1;
  return {
    percent: Math.round((100 * (total - missing.length)) / total),
    missing,
  };
}

type Field = (typeof fields)[number][0];
export type Values = Record<Field, string>;
type Choice = { value: string; label: string };
export type Choices = { regions: Choice[]; recipientCategories: Choice[] };

export function formValues(profile: Profile): Values {
  return Object.fromEntries(
    fields.map(([key]) => [
      key,
      key === "branchNumber"
        ? (profile.novaPostBranchName?.match(
            /№\s*([0-9A-Za-zА-Яа-яІіЇїЄєҐґ/-]+)/,
          )?.[1] ?? "")
        : String(profile[key] ?? ""),
    ]),
  ) as Values;
}

export function profileBody(
  values: Values,
  dirty: Partial<Record<Field, boolean>>,
  avatar?: File | null,
  branch?: Branch | null,
) {
  const patch: Record<string, string | number | null> = {};
  if (branch !== undefined) patch.novaPostBranchId = branch?.id ?? null;
  if (branch) patch.novaPostCityId = branch.cityId;
  for (const [key] of fields) {
    if (key === "branchNumber" || key === "email" || !dirty[key]) continue;
    const value = values[key].trim();
    if (key === "birthDate") patch[key] = value || null;
    else patch[key] = value;
  }
  if (avatar === null) patch.avatar = null;
  if (!avatar) return JSON.stringify(patch);

  const data = new FormData();
  for (const [key, value] of Object.entries(patch)) {
    data.set(key, String(value ?? ""));
  }
  data.set("avatar", avatar);
  return data;
}
