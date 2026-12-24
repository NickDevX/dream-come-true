const myDreams = "/account/dreams";
const submitDream = `${myDreams}/new`;

const catalog = "/dreams";

export const routes = {
  catalog,
  dream: (id: number) => `${catalog}/${encodeURIComponent(id)}`,
  home: "/",
  profile: "/account/profile",
  dreams: "/#dreams",
  howItWorks: "/how-it-works",
  faq: "/faq",
  terms: "/terms",
  privacy: "/privacy",
  saved: "/account/saved",
  myDreams,
  editDream: (id: number) => `${submitDream}?id=${id}`,
  help: "/account/help",
  dreamLimit: `${submitDream}?preview=limit`,
  signin: "/signin",
  signup: "/signup",
  submitDream,
  verifyEmail: "/verify-email",
  resetPassword: "/reset-password",
  forgotPassword: "/forgot-password",
} as const;

export const apiRoutes = {
  dreams: "/dreams/",
  myDreams: "/dreams/my/",
  savedDreams: "/dreams/saved/",
  dream: (
    id: number,
    action?:
      | "publish"
      | "save"
      | "edit"
      | "reserve"
      | "fulfill"
      | "request-cancellation",
  ) => `/dreams/${id}/${action ? `${action}/` : ""}`,
  reservations: "/reservations/",
  reservation: (id: number, action?: "delivery" | "cancel") =>
    `/reservations/${id}/${action ? `${action}/` : ""}`,
  cancellationRequests: "/cancellation-requests/",
  cancellationRequest: (id: number) => `/cancellation-requests/${id}/`,
  csrf: "/auth/csrf/",
  branches: "/delivery/branches/",
  profileChoices: "/auth/profile/choices/",
  me: "/auth/me/",
  resetPassword: "/auth/password/reset/",
  confirmPassword: "/auth/password/reset/confirm/",
  register: "/auth/register/",
  login: "/auth/login/",
  googleChallenge: "/auth/google/challenge/",
  google: "/auth/google/",
  verifyEmail: "/auth/verify-email/",
  refresh: "/auth/token/refresh/",
  logout: "/auth/logout/",
} as const;

export const navigationLinks = [
  { href: routes.dreams, label: "Мрії" },
  { href: routes.howItWorks, label: "Як це працює" },
  { href: routes.faq, label: "Часті запитання" },
];
