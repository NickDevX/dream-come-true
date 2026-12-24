import { ApiError, apiClient } from "./apiClient";
import { apiRoutes } from "./routes";

export const categories = {
  idp: "ВПО",
  elderly: "Людина поважного віку",
  child: "Дитина",
};
export const statuses = {
  draft: "Чернетка",
  published: "Опубліковано",
  reserved: "Зарезервовано",
  fulfilled: "Здійснено",
};
export const reservationStatuses = {
  active: "Активне",
  completed: "Завершено",
  cancelled: "Скасовано",
};
export type Reservation = {
  id: number;
  dream_id: number;
  dream_title: string;
  dream_image: string | null;
  dream_budget: string | null;
  product_url: string;
  status: keyof typeof reservationStatuses;
  created_at: string;
  completed_at: string | null;
  cancelled_at: string | null;
};
export type ReservationDelivery = {
  first_name: string;
  last_name: string;
  phone: string;
  nova_post_branch_id: number | null;
  nova_post_branch_name: string;
};
export const cancellationRequestStatuses = {
  pending: "Очікує розгляду",
  approved: "Схвалено",
  rejected: "Відхилено",
  resolved: "Закрито без розгляду",
};
export type CancellationRequest = {
  id: number;
  dream_id: number;
  dream_title: string;
  reason: string;
  status: keyof typeof cancellationRequestStatuses;
  admin_comment: string;
  created_at: string;
  reviewed_at: string | null;
};
export type Page<T> = {
  results: T[];
  next: string | null;
  previous?: string | null;
  count: number;
};
type DreamBase = {
  id: number;
  title: string;
  image: string | null;
  budget: string | null;
  status: keyof typeof statuses;
  fulfillment_method: "delivery" | "monobank" | "";
};
type Fundraising = {
  goal: string;
  last_synced_at: string | null;
  completed_at: string | null;
  remaining_amount: string;
  is_completed: boolean;
  is_closed: boolean;
  total_collected: string;
  progress_percentage: string;
  is_active: boolean;
} | null;
export type MyDream = DreamBase & {
  fundraising: Fundraising;
  created_at: string;
  updated_at: string;
  published_at: string | null;
  fulfilled_at: string | null;
};
export type EditableDream = DreamBase & {
  description: string;
  age: number | null;
  recipient_category: keyof typeof categories | "";
  product_url: string;
  monobank_url: string;
  created_at?: string;
  updated_at?: string;
};
export type Dream = Omit<EditableDream, "product_url" | "monobank_url"> & {
  fundraising: Fundraising;
  recipient_name: string;
  is_saved: boolean;
};
export type Detail = Dream &
  Pick<EditableDream, "product_url" | "monobank_url"> & {
    published_at: string | null;
  };
export function person(d: Dream) {
  return [
    d.recipient_name,
    d.age && `${d.age} р.`,
    d.recipient_category && categories[d.recipient_category],
  ]
    .filter(Boolean)
    .join(" / ");
}
export function money(value: string | null) {
  return value ? `${Number(value).toLocaleString("uk-UA")} ₴` : "";
}
export function saveDream(id: number, save: boolean) {
  return apiClient<void>(apiRoutes.dream(id, "save"), {
    method: save ? "POST" : "DELETE",
  });
}
export async function writeDream(id: number | undefined, body: FormData) {
  return apiClient<EditableDream>(id ? apiRoutes.dream(id) : apiRoutes.dreams, {
    method: id ? "PATCH" : "POST",
    body,
  });
}
export function reserveDream(id: number) {
  return apiClient<Reservation>(apiRoutes.dream(id, "reserve"), {
    method: "POST",
  });
}
export function fulfillDream(id: number) {
  return apiClient<MyDream>(apiRoutes.dream(id, "fulfill"), {
    method: "POST",
  });
}
export function requestDreamCancellation(id: number, reason: string) {
  return apiClient<CancellationRequest>(
    apiRoutes.dream(id, "request-cancellation"),
    {
      method: "POST",
      body: JSON.stringify({ reason }),
    },
  );
}
export function reservationError(error: unknown) {
  if (error instanceof ApiError) {
    if (error.status === 404)
      return "Резервування не знайдено або воно більше недоступне.";
    if (error.status === 400 || error.status === 403) {
      const messages = Object.values(error.data)
        .flat()
        .filter((v) => typeof v === "string");
      if (messages.length) return messages.join(" ");
    }
  }
  return "Не вдалося виконати запит. Спробуйте ще раз.";
}
export function dreamError(error: unknown) {
  if (error instanceof ApiError) {
    if (error.status === 404)
      return "Мрію не знайдено або вона більше недоступна.";
    if (error.status === 400 || error.status === 403) {
      const messages = Object.values(error.data)
        .flat()
        .filter((v) => typeof v === "string");
      if (messages.length) return messages.join(" ");
    }
  }
  return "Не вдалося виконати запит. Спробуйте ще раз.";
}
