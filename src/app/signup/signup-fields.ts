export const fields = [
  {
    id: "name",
    type: "text",
    label: "Ім’я",
    placeholder: "Олена",
    autoComplete: "given-name",
  },
  {
    id: "email",
    type: "email",
    label: "Електронна пошта",
    placeholder: "olena@example.org",
    autoComplete: "email",
  },
  {
    id: "password",
    type: "password",
    label: "Пароль",
    placeholder: "••••••••••",
    autoComplete: "new-password",
  },
  {
    id: "confirmation",
    type: "password",
    label: "Повторіть пароль",
    placeholder: "••••••••••",
    autoComplete: "new-password",
  },
] as const;
