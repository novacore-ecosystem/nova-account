import { SecurityPage } from "@/features/tenant";
import { Permissions } from "@/shared/authorization/permissions";
import { RequireAccess } from "@/shared/ui";

export default function Page() {
  return (
    <RequireAccess permission={Permissions.Security.View}>
      <SecurityPage />
    </RequireAccess>
  );
}
