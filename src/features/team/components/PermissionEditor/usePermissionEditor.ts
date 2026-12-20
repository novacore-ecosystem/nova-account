"use client";

import { useMemo, useState } from "react";

import type {
  AppKey,
  PermissionChange,
  PermissionDefinition,
} from "@/services/account/account.types";
import { errorMessage } from "@/shared/lib/error-message";

import type { PermissionEditorProps } from "./PermissionEditor";

export function usePermissionEditor({
  catalog,
  baseline,
  onSave,
}: PermissionEditorProps) {
  const apps = useMemo(
    () => [...new Set(catalog.map(p => p.app))] as AppKey[],
    [catalog],
  );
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

  return {
    apps,
    active,
    setActive,
    search,
    setSearch,
    savingApp,
    error,
    granted,
    isOn,
    setKeys,
    changeOf,
    save,
    discard,
    dirtyCount,
    modulesOf,
  };
}
