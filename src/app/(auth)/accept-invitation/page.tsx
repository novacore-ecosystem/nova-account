import { AcceptInvitationPage } from "@/features/auth";
import { pickableTenantAppCode } from "@/shared/lib/env";

export const dynamic = "force-dynamic";

export default function Page() {
  return <AcceptInvitationPage tenantAppCode={pickableTenantAppCode()} />;
}
