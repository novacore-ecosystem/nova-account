"use client";

import { useState } from "react";
import {
  Badge,
  Button,
  ContentPanel,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  ErrorState,
  LoadingState,
  PageHeader,
  Textarea,
} from "@novacore-ecosystem/frontend-next-shadcn";

import {
  useTenantQuery,
  useUpgradeMutation,
} from "@/features/tenant/api/tenant.queries";
import { SampleDataBadge } from "@/shared/ui";
import { errorMessage } from "@/shared/lib/error-message";
import { formatDate } from "@/shared/lib/format";
import { useToast } from "@/shared/toast";
import { useT } from "@/shared/i18n";

export function TenantPage() {
  const t = useT();
  const toast = useToast();
  const query = useTenantQuery();
  const upgrade = useUpgradeMutation();
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  const tenant = query.data;

  const submit = async () => {
    try {
      await upgrade.mutateAsync({ plan: "Enterprise", message });
      toast.success(t("tenant.upgradeRequested"), t("tenant.platformReply"));
      setOpen(false);
      setMessage("");
    } catch (e) {
      toast.error(t("tenant.sendFailed"), errorMessage(e));
    }
  };

  return (
    <>
      <PageHeader
        title={t("tenant.title")}
        description={t("tenant.description")}
        status={<SampleDataBadge label={t("tenant.sample")} />}
      />
      {query.isLoading ? <LoadingState /> : null}
      {query.isError ? (
        <ErrorState onRetry={() => void query.refetch()} />
      ) : null}
      {tenant ? (
        <div className="grid gap-4 lg:grid-cols-2">
          <ContentPanel className="space-y-3">
            <h2 className="font-semibold">{t("tenant.plan")}</h2>
            <p className="text-2xl font-semibold">{tenant.plan.name}</p>
            <p className="text-sm text-muted-foreground">
              Renews {formatDate(tenant.plan.renewsAt)}
            </p>
            <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
              {t("tenant.requestUpgrade")}
            </Button>
          </ContentPanel>

          <ContentPanel className="space-y-3">
            <h2 className="font-semibold">{t("tenant.apps")}</h2>
            <ul className="space-y-1.5 text-sm">
              {tenant.apps.map(app => (
                <li
                  key={app.key}
                  className="flex items-center justify-between rounded-md border border-border px-3 py-2"
                >
                  {app.name}
                  <Badge variant={app.granted ? "success" : "secondary"}>
                    {app.granted ? t("tenant.included") : t("tenant.notInPlan")}
                  </Badge>
                </li>
              ))}
            </ul>
          </ContentPanel>

          <ContentPanel className="space-y-3 lg:col-span-2">
            <h2 className="font-semibold">{t("tenant.usage")}</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              {tenant.usage.map(u => {
                const ratio = Math.min(
                  100,
                  Math.round((u.used / u.limit) * 100));
                return (
                  <div key={u.key} className="space-y-1 text-sm">
                    <div className="flex justify-between">
                      <span>{u.label}</span>
                      <span className="text-muted-foreground">
                        {u.used} of {u.limit} {u.unit}
                      </span>
                    </div>
                    <div className="h-2 overflow-hidden rounded bg-muted">
                      <div
                        className={`h-full ${ratio >= 90 ? "bg-warning" : "bg-primary"}`}
                        style={{ width: `${ratio}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </ContentPanel>
        </div>
      ) : null}

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{t("tenant.requestUpgrade")}</DialogTitle>
            <DialogDescription>{t("tenant.upgradeHint")}</DialogDescription>
          </DialogHeader>
          <Textarea
            rows={4}
            value={message}
            onChange={e => setMessage(e.target.value)}
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>
              {t("tenant.cancel")}
            </Button>
            <Button onClick={submit} disabled={upgrade.isPending}>
              {t("tenant.sendRequest")}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
