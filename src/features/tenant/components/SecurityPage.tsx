"use client";

import {
  Badge,
  Button,
  ContentPanel,
  ErrorState,
  Input,
  LoadingState,
  PageHeader,
  Switch,
} from "@novacore-ecosystem/frontend-next-shadcn";

import { useT } from "@/shared/i18n";
import { useSecurityPage } from "./useSecurityPage";

export function SecurityPage() {
  const t = useT();
  const {
    query,
    save,
    length,
    setLength,
    hours,
    setHours,
    mfa,
    setMfa,
    error,
    submit,
  } = useSecurityPage();

  return (
    <>
      <PageHeader
        title={t("tenant.securityTitle")}
        description={t("tenant.securityDescription")}
      />
      {query.isLoading ? <LoadingState /> : null}
      {query.isError ? (
        <ErrorState onRetry={() => void query.refetch()} />
      ) : null}
      {query.data ? (
        <ContentPanel className="max-w-xl space-y-4 text-sm">
          <label className="block space-y-1">
            <span className="font-medium">{t("tenant.minPassword")}</span>
            <Input
              className="w-32"
              value={length}
              onChange={e => setLength(e.target.value)}
            />
          </label>
          <label className="block space-y-1">
            <span className="font-medium">{t("tenant.signOutAfter")}</span>
            <Input
              className="w-32"
              value={hours}
              onChange={e => setHours(e.target.value)}
            />
          </label>
          <div className="flex items-center justify-between rounded-md border border-border p-3">
            <div>
              <p className="font-medium">
                Require two-step sign-in{" "}
                <Badge variant="secondary">{t("tenant.preview")}</Badge>
              </p>
              <p className="text-xs text-muted-foreground">
                {t("tenant.twoStepNote")}
              </p>
            </div>
            <Switch
              checked={mfa}
              onCheckedChange={setMfa}
              aria-label={t("tenant.twoStep")}
            />
          </div>
          {error ? <p className="text-destructive">{error}</p> : null}
          <Button onClick={submit} disabled={save.isPending}>
            {save.isPending ? t("tenant.saving") : t("tenant.save")}
          </Button>
        </ContentPanel>
      ) : null}
    </>
  );
}
