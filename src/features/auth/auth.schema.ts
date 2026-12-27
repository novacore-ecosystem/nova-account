import { z } from "zod";

export const loginSchema = z.object({
  username: z.string().trim().min(1, "login.usernameRequired"),
  password: z.string().min(1, "login.passwordRequired"),
});

export type LoginFormValues = z.infer<typeof loginSchema>;

const isPasswordLength = (value: string) =>
  value.length >= 8 && value.length <= 200;

/** An existing account may leave the password empty and keep its own */
export const createAcceptInvitationSchema = (isOptional: boolean) =>
  z
    .object({
      password: z
        .string()
        .refine(
          value => (isOptional && !value) || isPasswordLength(value),
          "invitation.passwordLength"),
      confirmPassword: z.string(),
    })
    .refine(
      values => values.password === values.confirmPassword,
      {
        path: ["confirmPassword"],
        message: "invitation.passwordMismatch",
      });

export type AcceptInvitationFormValues = z.infer<
  ReturnType<typeof createAcceptInvitationSchema>
>;
