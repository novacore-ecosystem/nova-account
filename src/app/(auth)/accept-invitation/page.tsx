import { AcceptInvitationPage } from "@/features/auth";
import { pickableTenantAppCode } from "@/shared/lib/env";

export const dynamic = "force-dynamic";

interface PageProps {
  searchParams: Promise<{
    tenant?: string;
    email?: string;
    code?: string;
    existing?: string;
  }>;
}

export default async function Page({ searchParams }: PageProps) {
  const { tenant, email, code, existing } = await searchParams;
  const invitation = email && code
    ? {
        tenantCode: tenant ?? null,
        email,
        code,
        hasAccount: existing === "1",
      }
    : null;

  return (
    <AcceptInvitationPage
      tenantAppCode={pickableTenantAppCode()}
      invitation={invitation}
    />
  );
}
