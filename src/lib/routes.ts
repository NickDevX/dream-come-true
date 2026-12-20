export const routes = {
  home: "/",
  profile: "/account/profile",
  dreams: "/#dreams",
  howItWorks: "/#how-it-works",
  faq: "/#faq",
  saved: "/saved",
  signin: "/signin",
  signup: "/signup",
  submitDream: "/signup",
  verifyEmail: "/verify-email",
} as const;

export const apiRoutes = {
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
