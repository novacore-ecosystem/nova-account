"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import {
  Badge,
  Button,
  ContentPanel,
  Input,
  PageHeader,
  RelativeTime,
} from "@novacore-ecosystem/frontend-next-shadcn";

import {
  useAddOriginMutation,
  useApiKeysQuery,
  useCreateKeyMutation,
  useOriginsQuery,
  useRemoveOriginMutation,
  useRevokeKeyMutation,
} from "@/features/tenant/api/tenant.queries";
import { errorMessage } from "@/shared/lib/error-message";
import { useToast } from "@/shared/toast";

export function DeveloperPage() {
  const toast = useToast();
  const keys = useApiKeysQuery().data ?? [];
  const origins = useOriginsQuery().data ?? [];
  const create = useCreateKeyMutation();
  const revoke = useRevokeKeyMutation();
  const addOrigin = useAddOriginMutation();
  const removeOrigin = useRemoveOriginMutation();
  const [name, setName] = useState("");
  const [origin, setOrigin] = useState("");
  const [secret, setSecret] = useState("");

  const run = async (action: () => Promise<unknown>, done: string) => {
    try {
      await action();
      toast.success(done);
    } catch (e) {
      toast.error("Could not complete", errorMessage(e));
    }
  };

  return (
    <>
      <PageHeader
        title="Developer"
        description="API keys and the websites allowed to load your widgets."
      />
      <div className="grid gap-4 lg:grid-cols-2">
        <ContentPanel className="space-y-3">
          <h2 className="font-semibold">API keys</h2>
          <div className="flex gap-2">
            <Input
              placeholder="Key name"
              value={name}
              onChange={e => setName(e.target.value)}
            />
            <Button
              disabled={!name.trim() || create.isPending}
              onClick={async () => {
                try {
                  const created = await create.mutateAsync(name);
                  setSecret(created.secret);
                  setName("");
                } catch (e) {
                  toast.error("Could not create", errorMessage(e));
                }
              }}
            >
              <Plus className="size-4" /> Create
            </Button>
          </div>
          {secret ? (
            <div className="rounded-md border border-warning/40 bg-warning/10 p-3 text-xs">
              <p className="font-medium">
                Copy this key now. It is shown only once.
              </p>
              <code className="mt-1 block break-all">{secret}</code>
              <Button variant="ghost" size="sm" onClick={() => setSecret("")}>
                I saved it
              </Button>
            </div>
          ) : null}
          <ul className="space-y-1.5 text-sm">
            {keys.map(k => (
              <li
                key={k.id}
                className="flex items-center gap-2 rounded-md border border-border px-3 py-2"
              >
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium">{k.name}</span>
                  <span className="block text-xs text-muted-foreground">
                    {k.prefix}... ·{" "}
                    {k.lastUsedAt ? (
                      <RelativeTime date={k.lastUsedAt} />
                    ) : (
                      "never used"
                    )}
                  </span>
                </span>
                {k.revoked ? (
                  <Badge variant="secondary">Revoked</Badge>
                ) : (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      run(() => revoke.mutateAsync(k.id), "Key revoked")
                    }
                  >
                    Revoke
                  </Button>
                )}
              </li>
            ))}
          </ul>
        </ContentPanel>

        <ContentPanel className="space-y-3">
          <h2 className="font-semibold">Allowed origins</h2>
          <p className="text-xs text-muted-foreground">
            Chat, product and article widgets only load on these websites.
          </p>
          <div className="flex gap-2">
            <Input
              placeholder="https://www.example.com"
              value={origin}
              onChange={e => setOrigin(e.target.value)}
            />
            <Button
              disabled={!origin.trim() || addOrigin.isPending}
              onClick={async () => {
                await run(
                  () => addOrigin.mutateAsync(origin),
                  "Origin allowed");
                setOrigin("");
              }}
            >
              Add
            </Button>
          </div>
          <ul className="space-y-1.5 text-sm">
            {origins.map(o => (
              <li
                key={o.id}
                className="flex items-center gap-2 rounded-md border border-border px-3 py-2"
              >
                <span className="min-w-0 flex-1 truncate">{o.origin}</span>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label={`Remove ${o.origin}`}
                  onClick={() =>
                    run(() => removeOrigin.mutateAsync(o.id), "Origin removed")
                  }
                >
                  <Trash2 className="size-4" />
                </Button>
              </li>
            ))}
          </ul>
        </ContentPanel>
      </div>
    </>
  );
}
