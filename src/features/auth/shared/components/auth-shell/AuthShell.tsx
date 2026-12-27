"use client";

import { Sparkles } from "lucide-react";

import { useT } from "@/shared/i18n";

interface AuthShellProps {
  title: string;
  hint: string;
  children: React.ReactNode;
}

export function AuthShell({ title, hint, children }: AuthShellProps) {
  const t = useT();

  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      <div className="relative hidden flex-col justify-between bg-sidebar p-10 text-sidebar-foreground lg:flex">
        <div className="flex items-center gap-2.5">
          <span className="flex size-8 items-center justify-center rounded-md bg-primary text-primary-foreground">
            <Sparkles className="size-4" />
          </span>
          <span className="text-lg font-semibold">Nova Account</span>
        </div>
        <div className="space-y-4">
          <h2 className="max-w-md text-3xl font-semibold leading-tight">
            {t("login.headline")}
          </h2>
          <p className="max-w-md text-sm text-sidebar-foreground/70">
            {t("login.intro")}
          </p>
        </div>
        <p className="text-xs text-sidebar-foreground/60">
          {t("login.workspace")}
        </p>
      </div>
      <div className="flex items-center justify-center p-6">
        <div className="w-full max-w-sm space-y-6">
          <div className="space-y-1">
            <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
            <p className="text-sm text-muted-foreground">{hint}</p>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}
