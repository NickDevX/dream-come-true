import * as z from "zod";

const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9\s]).+$/;
export const signupSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Введіть ім’я.")
      .max(50, "Занадто довге ім'я.")
      .regex(
        /^[a-zA-Zа-яА-ЯіІїЇєЄґҐ'’ʼ\s-]+$/,
        "Ім'я може містити лише літери, пробіли, дефіс та апостроф",
      ),
    email: z
      .string()
      .trim()
      .toLowerCase()
      .pipe(z.email("Введіть коректну електронну пошту")),
    password: z
      .string()
      .min(8, "Мінімум 8 символів.")
      .max(128, "Максимум 128 символів.")
      .regex(
        passwordRegex,
        "Додайте велику й малу латинські літери, цифру та спецсимвол.",
      ),

    confirmation: z.string().min(1, "Повторіть пароль."),
    consent: z
      .boolean()
      .refine(
        (checked) => checked,
        "Підтвердьте згоду з умовами та політикою конфіденційності.",
      ),
  })
  .refine((data) => data.password === data.confirmation, {
    path: ["confirmation"],
    message: "Паролі не збігаються.",
  });
export type SignupData = z.infer<typeof signupSchema>;
