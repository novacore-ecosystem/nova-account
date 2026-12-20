"use client";

import { useMemo, useState } from "react";
import { Lock } from "lucide-react";
import {
  Badge,
  Button,
  Checkbox,
  Input,
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from "@novacore-ecosystem/frontend-next-shadcn";

import type {
  AppKey,
  PermissionChange,
  PermissionDefinition,
} from "@/services/account/account.types";
import { GuardedButton } from "@/shared/ui";
import { errorMessage } from "@/shared/lib/error-message";
import { useT, type Translator } from "@/shared/i18n";

export const APP_LABEL: Record<string, string> = {
  account: "team.appAccount",
  wcm: "team.appWcm",
  cs: "team.appCs",
  "ai-studio": "team.appAiStudio",
  oms: "team.appOms",
};

interface PermissionEditorProps {
  catalog: PermissionDefinition[];
  /** Keys held right now */
  baseline: string[];
  /** Keys that come from somewhere else (roles); shown locked */
  inherited?: Record<string, string>;
  scope: Set<string>;
  held: Set<string>;
  readOnly: boolean;
  readOnlyReason?: string;
  /** Called with the change of one app only */
  onSave: (app: AppKey, change: PermissionChange) => Promise<void>;
}

const reasonFor = (
  key: string,
  scope: Set<string>,
  held: Set<string>,
  t: Translator) => {
  if (!scope.has(key)) return t("team.notInPlan");
  if (!held.has(key)) return t("team.notHeld");
  return null;
};

/**
 * Permissions split by app and module. Each app tab keeps its own pending
 * changes and saves on its own as grant and revoke lists
 */
export function PermissionEditor({
  catalog,
  baseline,
  inherited = {},
  scope,
  held,
  readOnly,
  readOnlyReason,
  onSave,
}: PermissionEditorProps) {
  const t = useT();
  const apps = useMemo(
    () => [...new Set(catalog.map(p => p.app))] as AppKey[],
    [catalog]);
  const [active, setActive] = useState<AppKey>(apps[0] ?? "account");
  const [search, setSearch] = useState("");
  const [pending, setPending] = useState<Record<string, boolean>>({});
  const [savingApp, setSavingApp] = useState<AppKey | null>(null);
  const [error, setError] = useState("");

  const granted = useMemo(() => new Set(baseline), [baseline]);
  const isOn = (key: string) => pending[key] ?? granted.has(key);

  const setKeys = (keys: string[], on: boolean) =>
    setPending(current => {
      const next = { ...current };
      for (const key of keys) {
        if (granted.has(key) === on) delete next[key];
        else next[key] = on;
      }
      return next;
    });

  const changeOf = (app: AppKey): PermissionChange => {
    const keys = Object.keys(pending).filter(
      k => catalog.find(p => p.key === k)?.app === app,
    );
    return {
      grant: keys.filter(k => pending[k]),
      revoke: keys.filter(k => !pending[k]),
    };
  };

  const save = async (app: AppKey) => {
    setError("");
    setSavingApp(app);
    try {
      const change = changeOf(app);
      await onSave(app, change);
      setPending(current => {
        const next = { ...current };
        for (const key of [...change.grant, ...change.revoke]) delete next[key];
        return next;
      });
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setSavingApp(null);
    }
  };

  const discard = (app: AppKey) =>
    setPending(current => {
      const next = { ...current };
      for (const key of Object.keys(next))
        if (catalog.find(p => p.key === key)?.app === app) delete next[key];
      return next;
    });

  const dirtyCount = (app: AppKey) => {
    const change = changeOf(app);
    return change.grant.length + change.revoke.length;
  };

  const term = search.trim().toLowerCase();
  const modulesOf = (app: AppKey) => {
    const map = new Map<string, PermissionDefinition[]>();
    for (const p of catalog.filter(x => x.app === app)) {
      const matches =
        !term ||
        p.label.toLowerCase().includes(term) ||
        p.description.toLowerCase().includes(term) ||
        p.module.toLowerCase().includes(term);
      if (matches) map.set(p.module, [...(map.get(p.module) ?? []), p]);
    }
    return [...map.entries()];
  };

  return (
    <Tabs value={active} onValueChange={value => setActive(value as AppKey)}>
      <div className="flex flex-wrap items-center gap-2">
        <TabsList className="h-auto flex-wrap">
          {apps.map(app => {
            const total = catalog.filter(p => p.app === app);
            const on = total.filter(p => isOn(p.key)).length;
            const dirty = dirtyCount(app);
            return (
              <TabsTrigger key={app} value={app} className="gap-1.5">
                {APP_LABEL[app] ? t(APP_LABEL[app]) : app}
                <span className="text-xs text-muted-foreground">
                  {on}/{total.length}
                </span>
                {dirty > 0 ? (
                  <span
                    className="size-1.5 rounded-full bg-primary"
                    aria-label={t("team.unsaved")}
                  />
                ) : null}
              </TabsTrigger>
            );
          })}
        </TabsList>
        <Input
          aria-label={t("team.searchPermissions")}
          placeholder={t("team.searchPermissions")}
          className="ml-auto max-w-56"
          value={search}
          onChange={event => setSearch(event.target.value)}
        />
      </div>

      {apps.map(app => {
        const modules = modulesOf(app);
        const dirty = dirtyCount(app);
        return (
          <TabsContent key={app} value={app} className="mt-3 space-y-3">
            {modules.length === 0 ? (
              <p className="text-sm text-muted-foreground">
                {t("team.noPermissionMatch")}
              </p>
            ) : null}
            {modules.map(([module, items]) => {
              const editable = items.filter(
                p =>
                  !readOnly &&
                  !inherited[p.key] &&
                  (granted.has(p.key) || !reasonFor(p.key, scope, held, t)),
              );
              const onCount = items.filter(p => isOn(p.key)).length;
              const allOn =
                editable.length > 0 && editable.every(p => isOn(p.key));
              return (
                <fieldset
                  key={module}
                  className="rounded-lg border border-border bg-card"
                >
                  <legend className="sr-only">{module}</legend>
                  <div className="flex items-center gap-2 border-b border-border px-3 py-2">
                    <Checkbox
                      aria-label={t("team.selectAll", { module })}
                      disabled={editable.length === 0}
                      checked={
                        allOn ? true : onCount > 0 ? "indeterminate" : false
                      }
                      onCheckedChange={() =>
                        setKeys(
                          editable.map(p => p.key),
                          !allOn)
                      }
                    />
                    <span className="text-sm font-semibold">{module}</span>
                    <Badge variant="secondary">
                      {onCount}/{items.length}
                    </Badge>
                  </div>
                  <div className="grid gap-x-4 gap-y-2 p-3 sm:grid-cols-2">
                    {items.map(p => {
                      const via = inherited[p.key];
                      const reason = via
                        ? t("team.fromRole", { via })
                        : reasonFor(p.key, scope, held, t);
                      const locked =
                        readOnly || !!via || (!!reason && !granted.has(p.key));
                      return (
                        <label
                          key={p.key}
                          className={`flex items-start gap-2 text-sm ${locked && !isOn(p.key) ? "opacity-60" : ""}`}
                        >
                          <Checkbox
                            checked={isOn(p.key) || !!via}
                            disabled={locked}
                            onCheckedChange={value =>
                              setKeys([p.key], value === true)
                            }
                          />
                          <span className="min-w-0">
                            <span className="font-medium">{p.label}</span>
                            <span className="block text-xs text-muted-foreground">
                              {reason ? (
                                <span className="inline-flex items-center gap-1">
                                  <Lock className="size-3" /> {reason}
                                </span>
                              ) : (
                                p.description
                              )}
                            </span>
                          </span>
                        </label>
                      );
                    })}
                  </div>
                </fieldset>
              );
            })}

            <div className="sticky bottom-0 flex flex-wrap items-center gap-2 rounded-lg border border-border bg-background/95 px-3 py-2 backdrop-blur">
              <span className="text-sm text-muted-foreground">
                {dirty === 0
                  ? t("team.noChangesApp")
                  : t(
"team.toGrantRevoke",
{
                      grant: changeOf(app).grant.length,
                      revoke: changeOf(app).revoke.length,
                    })}
              </span>
              {error ? (
                <span className="text-sm text-destructive">{error}</span>
              ) : null}
              <div className="ml-auto flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={dirty === 0 || savingApp !== null}
                  onClick={() => discard(app)}
                >
                  {t("team.discard")}
                </Button>
                <GuardedButton
                  size="sm"
                  allowed={!readOnly}
                  reason={readOnlyReason}
                  disabled={dirty === 0 || savingApp !== null}
                  onClick={() => void save(app)}
                >
                  {savingApp === app
                    ? t("team.saving")
                    : t(
"team.saveApp",
{
                        app: APP_LABEL[app] ? t(APP_LABEL[app]) : app,
                      })}
                </GuardedButton>
              </div>
            </div>
          </TabsContent>
        );
      })}
    </Tabs>
  );
}
