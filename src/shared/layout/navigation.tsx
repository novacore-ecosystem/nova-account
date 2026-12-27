import {
  Building2,
  ClipboardList,
  Code2,
  LayoutGrid,
  ShieldCheck,
  Users,
  KeyRound,
} from "lucide-react";
import type { Translator } from "@novacore-ecosystem/frontend-foundation";
import type { NavigationGroup } from "@novacore-ecosystem/frontend-next-shadcn";

import { Permissions } from "@/shared/authorization/permissions";

/**
 * Group ids are storage keys for the open or closed state; renaming one
 * resets what users saved
 */
export function buildNavigation(t: Translator): NavigationGroup[] {
  return [
    {
      id: "root",
      items: [
        {
          id: "home",
          label: t("shell.nav.home"),
          href: "/",
          icon: <LayoutGrid className="h-4 w-4" />,
        },
      ],
    },
    {
      id: "people",
      title: t("shell.nav.people"),
      collapsible: true,
      items: [
        {
          id: "members",
          label: t("shell.nav.members"),
          href: "/members",
          permission: Permissions.Account.View,
          icon: <Users className="h-4 w-4" />,
        },
        {
          id: "roles",
          label: t("shell.nav.roles"),
          href: "/roles",
          permission: Permissions.Role.View,
          icon: <KeyRound className="h-4 w-4" />,
        },
      ],
    },
    {
      id: "organization",
      title: t("shell.nav.organization"),
      collapsible: true,
      items: [
        {
          id: "tenant",
          label: t("shell.nav.tenant"),
          href: "/tenant",
          permission: Permissions.Tenant.View,
          icon: <Building2 className="h-4 w-4" />,
        },
        {
          id: "security",
          label: t("shell.nav.security"),
          href: "/security",
          permission: Permissions.Security.View,
          icon: <ShieldCheck className="h-4 w-4" />,
        },
        {
          id: "audit",
          label: t("shell.nav.audit"),
          href: "/audit",
          permission: Permissions.Audit.View,
          icon: <ClipboardList className="h-4 w-4" />,
        },
        {
          id: "developer",
          label: t("shell.nav.developer"),
          href: "/developer",
          permission: Permissions.ApiKey.View,
          icon: <Code2 className="h-4 w-4" />,
        },
      ],
    },
  ];
}

const PAGE_TITLES: Record<string, string> = {
  "/": "home",
  "/members": "members",
  "/roles": "roles",
  "/tenant": "tenant",
  "/security": "security",
  "/audit": "audit",
  "/developer": "developer",
};

const SECTION_OF: Record<string, string> = {
  "/members": "people",
  "/roles": "people",
  "/tenant": "organization",
  "/security": "organization",
  "/audit": "organization",
  "/developer": "organization",
};

export function buildBreadcrumb(pathname: string, t: Translator) {
  const nav = (key: string) => t(`shell.nav.${key}`);
  if (pathname === "/") return [{ label: nav("home") }];

  const [, base = "", child] = pathname.split("/");
  const root = `/${base}`;
  const sectionKey = SECTION_OF[root];
  const titleKey = PAGE_TITLES[root];
  if (!titleKey) return [];

  const trail = sectionKey ? [{ label: nav(sectionKey) }] : [];
  if (!child) return [...trail, { label: nav(titleKey) }];

  const leaf = nav(child === "new" ? "new" : "details");
  return [...trail, { label: nav(titleKey), href: root }, { label: leaf }];
}
