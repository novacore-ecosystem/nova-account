"use client";

import Link from "next/link";
import {
  Button,
  FormField,
  Input,
  PasswordInput,
  TenantSelector,
} from "@novacore-ecosystem/frontend-next-shadcn";

import { useAcceptInvitationPage } from "./useAcceptInvitationPage";
import { AuthShell } from "@/features/auth/shared";
import { Form } from "@/shared/forms";
import { useT } from "@/shared/i18n";

interface AcceptInvitationPageProps {
  /** App code when the user must pick a tenant first; null when the env fixes it */
  tenantAppCode: string | null;
}

export function AcceptInvitationPage({
  tenantAppCode,
}: AcceptInvitationPageProps) {
  const t = useT();
  const {
    form,
    submit,
    error,
    pending,
    isDone,
    tenantDirectory,
    selectedTenant,
    setSelectedTenant,
  } = useAcceptInvitationPage(tenantAppCode);
  const {
    register,
    formState: { errors },
  } = form;
  const errorOf = (message?: string) => message ? t(message) : undefined;

  return (
    <AuthShell title={t("invitation.title")} hint={t("invitation.hint")}>
      {isDone ? (
        <p role="status" className="text-sm">{t("invitation.done")}</p>
      ) : (
        <Form form={form} onSubmit={submit} className="grid gap-4">
          {tenantDirectory ? (
            <FormField label={t("login.tenant")} htmlFor="tenant">
              <TenantSelector
                service={tenantDirectory}
                value={selectedTenant}
                onChange={setSelectedTenant}
                disabled={pending}
              />
            </FormField>
          ) : null}
          <FormField
            label={t("invitation.email")}
            htmlFor="email"
            error={errorOf(errors.email?.message)}
          >
            <Input
              id="email"
              type="email"
              autoComplete="email"
              invalid={!!errors.email}
              {...register("email")}
            />
          </FormField>
          <FormField
            label={t("invitation.code")}
            htmlFor="code"
            error={errorOf(errors.code?.message)}
          >
            <Input
              id="code"
              autoComplete="one-time-code"
              invalid={!!errors.code}
              {...register("code")}
            />
          </FormField>
          <FormField
            label={t("invitation.password")}
            htmlFor="password"
            error={errorOf(errors.password?.message)}
          >
            <PasswordInput
              id="password"
              autoComplete="new-password"
              invalid={!!errors.password}
              {...register("password")}
            />
          </FormField>
          <FormField
            label={t("invitation.confirmPassword")}
            htmlFor="confirmPassword"
            error={errorOf(errors.confirmPassword?.message)}
          >
            <PasswordInput
              id="confirmPassword"
              autoComplete="new-password"
              invalid={!!errors.confirmPassword}
              {...register("confirmPassword")}
            />
          </FormField>
          {error ? (
            <p role="alert" className="text-sm text-destructive">{error}</p>
          ) : null}
          <Button type="submit" loading={pending} className="w-full">
            {t("invitation.submit")}
          </Button>
        </Form>
      )}
      <Link href="/login" className="block text-sm text-primary hover:underline">
        {t("invitation.backToSignIn")}
      </Link>
    </AuthShell>
  );
}
