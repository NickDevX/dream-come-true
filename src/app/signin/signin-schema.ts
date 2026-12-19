import * as z from "zod";

export const signinSchema = z.object({
  email: z
    .string()
    .trim()
    .toLowerCase()
    .pipe(z.email("Введіть коректну електронну пошту")),
  password: z.string().min(1, "Введіть пароль."),
});
export type SigninData = z.infer<typeof signinSchema>;
