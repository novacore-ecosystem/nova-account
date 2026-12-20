"use client";

import { ArrowUpRight, CheckCircle2, Circle } from "lucide-react";
import {
  ContentPanel,
  LoadingState,
  PageHeader,
} from "@novacore-ecosystem/frontend-next-shadcn";
import Link from "next/link";

import { useMemberStatsQuery } from "@/features/team/api/team.queries";
import { useTenantQuery } from "@/features/tenant/api/tenant.queries";
import { SUITE_APPS } from "@/shared/layout/suite-apps";
import { useT } from "@/shared/i18n";

export function LauncherPage() {
  const t = useT();
  const tenant = useTenantQuery().data;
  const stats = useMemberStatsQuery().data;

  if (!tenant) return <LoadingState />;

  const grantedKeys = tenant.apps
    .filter(a => a.granted)
    .map(a => a.key as string);
  const apps = SUITE_APPS.filter(
    a => a.id !== "account" && grantedKeys.includes(a.id),
  );

  const hasTeam = (stats?.active ?? 0) > 1;
  const hasPending = (stats?.pending ?? 0) > 0;
  const steps = [
    { label: t("tenant.stepInvite"), done: hasTeam, href: "/members" },
    { label: t("tenant.stepReview"), done: !hasPending, href: "/members" },
    { label: t("tenant.stepOrigins"), done: false, href: "/developer" },
  ];

  return (
    <>
      <PageHeader
        title={t("tenant.welcome", { name: tenant.name })}
        description={t("tenant.launcherHint")}
      />
      <section
        aria-label={t("tenant.yourApps")}
        className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3"
      >
        {apps.map(app => (
          <a
            key={app.id}
            href={app.href}
            className="group rounded-lg border border-border bg-card p-4 hover:border-primary"
          >
            <p className="flex items-center justify-between font-semibold">
              {app.name}
              <ArrowUpRight className="size-4 text-muted-foreground group-hover:text-primary" />
            </p>
            <p className="mt-1 text-sm text-muted-foreground">
              {app.description}
            </p>
          </a>
        ))}
      </section>
      <ContentPanel className="max-w-xl space-y-2">
        <h2 className="font-semibold">{t("tenant.getStarted")}</h2>
        <ul className="space-y-1.5 text-sm">
          {steps.map(s => (
            <li key={s.label}>
              <Link
                href={s.href}
                className="flex items-center gap-2 hover:underline"
              >
                {s.done ? (
                  <CheckCircle2 className="size-4 text-success" />
                ) : (
                  <Circle className="size-4 text-muted-foreground" />
                )}
                {s.label}
              </Link>
            </li>
          ))}
        </ul>
      </ContentPanel>
    </>
  );
}
