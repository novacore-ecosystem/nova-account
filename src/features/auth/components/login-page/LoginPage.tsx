"use client";

import Link from "next/link";
import {
  Button,
  FormField,
  Input,
  PasswordInput,
  TenantSelector,
} from "@novacore-ecosystem/frontend-next-shadcn";

import { useLoginPage } from "./useLoginPage";
import { AuthShell } from "@/features/auth/shared";
import { Form } from "@/shared/forms";
import { useT } from "@/shared/i18n";

interface LoginPageProps {
  demoAccounts: { username: string; label: string }[];
  /** App code when the user must pick a tenant first; null when the env fixes it */
  tenantAppCode: string | null;
}

export function LoginPage({ demoAccounts, tenantAppCode }: LoginPageProps) {
  const t = useT();
  const {
    form,
    submit,
    error,
    pending,
    signInAs,
    tenantDirectory,
    selectedTenant,
    setSelectedTenant,
  } = useLoginPage(tenantAppCode);
  const {
    register,
    formState: { errors },
  } = form;

  return (
    <AuthShell title={t("login.signIn")} hint={t("login.signInHint")}>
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
          label={t("login.username")}
          htmlFor="username"
          error={
            errors.username?.message
              ? t(errors.username.message)
              : undefined
          }
        >
          <Input
            id="username"
            autoComplete="username"
            invalid={!!errors.username}
            {...register("username")}
          />
        </FormField>
        <FormField
          label={t("login.password")}
          htmlFor="password"
          error={
            errors.password?.message
              ? t(errors.password.message)
              : undefined
          }
        >
          <PasswordInput
            id="password"
            autoComplete="current-password"
            invalid={!!errors.password}
            {...register("password")}
          />
        </FormField>
        {error ? (
          <p role="alert" className="text-sm text-destructive">
            {error}
          </p>
        ) : null}
        <Button type="submit" loading={pending} className="w-full">
          {t("login.signIn")}
        </Button>
      </Form>
      <Link href="/accept-invitation" className="block text-sm text-primary hover:underline">
        {t("login.haveInvitation")}
      </Link>
      {demoAccounts.length ? (
        <div className="space-y-2 rounded-lg border border-dashed border-border p-3">
          <p className="text-xs font-medium text-muted-foreground">
            {t("login.devAccounts")}
          </p>
          <div className="flex flex-wrap gap-2">
            {demoAccounts.map(account => (
              <Button
                key={account.username}
                type="button"
                size="sm"
                variant="outline"
                disabled={pending}
                onClick={() => signInAs(account.username)}
              >
                {account.label}
              </Button>
            ))}
          </div>
        </div>
      ) : null}
    </AuthShell>
  );
}
