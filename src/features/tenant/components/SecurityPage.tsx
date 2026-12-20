"use client";

import { useEffect, useState } from "react";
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

import {
  useSaveSecurityMutation,
  useSecurityQuery,
} from "@/features/tenant/api/tenant.queries";
import { errorMessage } from "@/shared/lib/error-message";
import { useToast } from "@/shared/toast";
import { useT } from "@/shared/i18n";

export function SecurityPage() {
  const t = useT();
  const toast = useToast();
  const query = useSecurityQuery();
  const save = useSaveSecurityMutation();
  const [length, setLength] = useState("");
  const [hours, setHours] = useState("");
  const [mfa, setMfa] = useState(false);
  const [error, setError] = useState("");

  useEffect(
    () => {
      if (!query.data) return;
      setLength(String(query.data.minPasswordLength));
      setHours(String(query.data.sessionHours));
      setMfa(query.data.requireMfa);
    },
    [query.data]);

  const submit = async () => {
    setError("");
    try {
      await save.mutateAsync({
        minPasswordLength: Number(length),
        sessionHours: Number(hours),
        requireMfa: mfa,
      });
      toast.success(t("tenant.securitySaved"));
    } catch (e) {
      setError(errorMessage(e));
    }
  };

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
