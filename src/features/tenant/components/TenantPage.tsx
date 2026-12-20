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

export function TenantPage() {
  const toast = useToast();
  const query = useTenantQuery();
  const upgrade = useUpgradeMutation();
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState("");
  const tenant = query.data;

  const submit = async () => {
    try {
      await upgrade.mutateAsync({ plan: "Enterprise", message });
      toast.success(
        "Upgrade requested",
        "The platform team will get back to you");
      setOpen(false);
      setMessage("");
    } catch (e) {
      toast.error("Could not send", errorMessage(e));
    }
  };

  return (
    <>
      <PageHeader
        title="Plan & apps"
        description="What your organization has. The platform team changes the plan and which apps are included."
        status={<SampleDataBadge label="Sample plan data" />}
      />
      {query.isLoading ? <LoadingState /> : null}
      {query.isError ? (
        <ErrorState onRetry={() => void query.refetch()} />
      ) : null}
      {tenant ? (
        <div className="grid gap-4 lg:grid-cols-2">
          <ContentPanel className="space-y-3">
            <h2 className="font-semibold">Plan</h2>
            <p className="text-2xl font-semibold">{tenant.plan.name}</p>
            <p className="text-sm text-muted-foreground">
              Renews {formatDate(tenant.plan.renewsAt)}
            </p>
            <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
              Request an upgrade
            </Button>
          </ContentPanel>

          <ContentPanel className="space-y-3">
            <h2 className="font-semibold">Apps</h2>
            <ul className="space-y-1.5 text-sm">
              {tenant.apps.map(app => (
                <li
                  key={app.key}
                  className="flex items-center justify-between rounded-md border border-border px-3 py-2"
                >
                  {app.name}
                  <Badge variant={app.granted ? "success" : "secondary"}>
                    {app.granted ? "Included" : "Not in your plan"}
                  </Badge>
                </li>
              ))}
            </ul>
          </ContentPanel>

          <ContentPanel className="space-y-3 lg:col-span-2">
            <h2 className="font-semibold">Usage</h2>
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
            <DialogTitle>Request an upgrade</DialogTitle>
            <DialogDescription>
              Tell us what you need and we will reply by email.
            </DialogDescription>
          </DialogHeader>
          <Textarea
            rows={4}
            value={message}
            onChange={e => setMessage(e.target.value)}
          />
          <DialogFooter>
            <Button variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button onClick={submit} disabled={upgrade.isPending}>
              Send request
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
