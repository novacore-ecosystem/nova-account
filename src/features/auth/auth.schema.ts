import { z } from "zod";

export const loginSchema = z.object({
  username: z.string().trim().min(1, "login.usernameRequired"),
  password: z.string().min(1, "login.passwordRequired"),
});

export type LoginFormValues = z.infer<typeof loginSchema>;

export const acceptInvitationSchema = z
  .object({
    email: z.string().trim().email("invitation.emailInvalid"),
    code: z
      .string()
      .trim()
      .min(1, "invitation.codeRequired")
      .max(20, "invitation.codeRequired"),
    password: z
      .string()
      .min(8, "invitation.passwordLength")
      .max(200, "invitation.passwordLength"),
    confirmPassword: z.string(),
  })
  .refine(
    values => values.password === values.confirmPassword,
    {
      path: ["confirmPassword"],
      message: "invitation.passwordMismatch",
    });

export type AcceptInvitationFormValues = z.infer<typeof acceptInvitationSchema>;
