import type { Profile } from "@/hooks/useProfile";

export const fields = [
  ["firstName", "Ім’я", "text"],
  ["lastName", "Прізвище", "text"],
  ["email", "Електронна пошта", "email"],
  ["phone", "Телефон", "tel"],
  ["birthDate", "Дата народження", "date"],
  ["recipientCategory", "Категорія отримувача", "recipientCategories"],
  ["region", "Область • необов’язково", "regions"],
  ["city", "Населений пункт • необов’язково", "text"],
  ["novaPostBranchName", "Відділення Нової пошти (місто й номер)", "text"],
  ["bio", "Про себе • необов’язково", "textarea"],
] as const;

type Field = (typeof fields)[number][0];
export type Values = Record<Field, string>;
type Choice = { value: string; label: string };
export type Choices = { regions: Choice[]; recipientCategories: Choice[] };

export function formValues(profile: Profile): Values {
  return Object.fromEntries(
    fields.map(([key]) => [key, String(profile[key] ?? "")]),
  ) as Values;
}

export function profileBody(
  values: Values,
  dirty: Partial<Record<Field, boolean>>,
  avatar?: File | null,
) {
  const patch: Record<string, string | null> = {};
  for (const [key] of fields) {
    if (key === "email" || !dirty[key]) continue;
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
