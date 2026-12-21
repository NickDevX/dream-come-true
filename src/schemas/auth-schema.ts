import { z } from "zod";

export const challengeSchema = z.object({
  nonce: z.string().min(1),
  csrfToken: z.string().min(1),
});
export const csrfSchema = challengeSchema.pick({ csrfToken: true });
export const tokensSchema = z.object({
  access: z.string().min(1),
});

export type Challenge = z.infer<typeof challengeSchema>;
export type Tokens = z.infer<typeof tokensSchema>;
