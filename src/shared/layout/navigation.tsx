import {
  Building2,
  ClipboardList,
  Code2,
  LayoutGrid,
  ShieldCheck,
  Users,
  KeyRound,
} from "lucide-react";
import type { NavigationGroup } from "@novacore-ecosystem/frontend-next-shadcn";

import { Permissions } from "@/shared/authorization/permissions";

/**
 * Group ids are storage keys for the open or closed state; renaming one
 * resets what users saved
 */
export function buildNavigation(): NavigationGroup[] {
  return [
    {
      id: "root",
      items: [
        {
          id: "home",
          label: "Home",
          href: "/",
          icon: <LayoutGrid className="h-4 w-4" />,
        },
      ],
    },
    {
      id: "people",
      title: "People",
      collapsible: true,
      items: [
        {
          id: "members",
          label: "Team members",
          href: "/members",
          permission: Permissions.User.View,
          icon: <Users className="h-4 w-4" />,
        },
        {
          id: "roles",
          label: "Roles & permissions",
          href: "/roles",
          permission: Permissions.Role.View,
          icon: <KeyRound className="h-4 w-4" />,
        },
      ],
    },
    {
      id: "organization",
      title: "Organization",
      collapsible: true,
      items: [
        {
          id: "tenant",
          label: "Plan & apps",
          href: "/tenant",
          permission: Permissions.Tenant.View,
          icon: <Building2 className="h-4 w-4" />,
        },
        {
          id: "security",
          label: "Security",
          href: "/security",
          permission: Permissions.Security.View,
          icon: <ShieldCheck className="h-4 w-4" />,
        },
        {
          id: "audit",
          label: "Audit log",
          href: "/audit",
          permission: Permissions.Audit.View,
          icon: <ClipboardList className="h-4 w-4" />,
        },
        {
          id: "developer",
          label: "Developer",
          href: "/developer",
          permission: Permissions.ApiKey.View,
          icon: <Code2 className="h-4 w-4" />,
        },
      ],
    },
  ];
}

const PAGE_TITLES: Record<string, string> = {
  "/": "Home",
  "/members": "Team members",
  "/roles": "Roles & permissions",
  "/tenant": "Plan & apps",
  "/security": "Security",
  "/audit": "Audit log",
  "/developer": "Developer",
};

const SECTION_OF: Record<string, string> = {
  "/members": "People",
  "/roles": "People",
  "/tenant": "Organization",
  "/security": "Organization",
  "/audit": "Organization",
  "/developer": "Organization",
};

export function buildBreadcrumb(pathname: string) {
  if (pathname === "/") return [{ label: "Home" }];

  const [, base = "", child] = pathname.split("/");
  const root = `/${base}`;
  const section = SECTION_OF[root];
  const title = PAGE_TITLES[root];
  if (!title) return [];

  const trail = section ? [{ label: section }] : [];
  if (!child) return [...trail, { label: title }];

  const leaf = child === "new" ? "New" : "Details";
  return [...trail, { label: title, href: root }, { label: leaf }];
}
