import * as z from "zod";

export const passwordRegex =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[!"#$%&'()*+,\-./:;<=>?@[\\\]^_`{|}~]).+$/;
export const signupSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(2, "Введіть ім’я.")
      .max(50, "Занадто довге ім'я.")
      .regex(
        /^[\p{L}\s'’ʼ-]+$/u,
        "Ім’я може містити лише літери, пробіли, дефіс та апостроф.",
      )
      .refine(
        (val) => (val.match(/\p{L}/gu)?.length ?? 0) >= 2,
        "Ім’я має містити щонайменше 2 літери.",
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
