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

export function SecurityPage() {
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
      toast.success("Security settings saved");
    } catch (e) {
      setError(errorMessage(e));
    }
  };

  return (
    <>
      <PageHeader
        title="Security"
        description="Rules that apply to everyone who signs in to your workspace."
      />
      {query.isLoading ? <LoadingState /> : null}
      {query.isError ? (
        <ErrorState onRetry={() => void query.refetch()} />
      ) : null}
      {query.data ? (
        <ContentPanel className="max-w-xl space-y-4 text-sm">
          <label className="block space-y-1">
            <span className="font-medium">Minimum password length</span>
            <Input
              className="w-32"
              value={length}
              onChange={e => setLength(e.target.value)}
            />
          </label>
          <label className="block space-y-1">
            <span className="font-medium">Sign out after (hours)</span>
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
                <Badge variant="secondary">Preview</Badge>
              </p>
              <p className="text-xs text-muted-foreground">
                Saved but not enforced yet; the sign-in service has no second
                step today.
              </p>
            </div>
            <Switch
              checked={mfa}
              onCheckedChange={setMfa}
              aria-label="Require two-step sign-in"
            />
          </div>
          {error ? <p className="text-destructive">{error}</p> : null}
          <Button onClick={submit} disabled={save.isPending}>
            {save.isPending ? "Saving..." : "Save"}
          </Button>
        </ContentPanel>
      ) : null}
    </>
  );
}
