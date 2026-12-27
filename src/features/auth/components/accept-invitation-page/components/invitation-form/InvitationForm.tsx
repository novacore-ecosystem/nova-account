"use client";

import {
  Button,
  FormField,
  Input,
  PasswordInput,
} from "@novacore-ecosystem/frontend-next-shadcn";

import { useInvitationForm } from "./useInvitationForm";
import type { InvitationLink } from "../../accept-invitation-page.types";
import { Form } from "@/shared/forms";
import { useT } from "@/shared/i18n";

interface InvitationFormProps {
  tenantAppCode: string | null;
  invitation: InvitationLink;
}

export function InvitationForm({
  tenantAppCode,
  invitation,
}: InvitationFormProps) {
  const t = useT();
  const {
    form,
    submit,
    error,
    pending,
    isDone,
    tenantName,
  } = useInvitationForm(tenantAppCode, invitation);
  const {
    register,
    formState: { errors },
  } = form;
  const errorOf = (message?: string) => message ? t(message) : undefined;
  const passwordPlaceholder = invitation.hasAccount
    ? t("invitation.keepPassword")
    : undefined;

  if (isDone)
    return <p role="status" className="text-sm">{t("invitation.done")}</p>;

  return (
    <Form form={form} onSubmit={submit} className="grid gap-4">
      {tenantName ? (
        <FormField label={t("login.tenant")} htmlFor="tenant">
          <Input id="tenant" value={tenantName} readOnly disabled />
        </FormField>
      ) : null}
      <FormField label={t("invitation.email")} htmlFor="email">
        <Input id="email" value={invitation.email} readOnly disabled />
      </FormField>
      <FormField
        label={t("invitation.password")}
        htmlFor="password"
        error={errorOf(errors.password?.message)}
      >
        <PasswordInput
          id="password"
          autoComplete="new-password"
          placeholder={passwordPlaceholder}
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
  );
}
