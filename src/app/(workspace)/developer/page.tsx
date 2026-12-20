import { DeveloperPage } from "@/features/tenant";
import { Permissions } from "@/shared/authorization/permissions";
import { RequireAccess } from "@/shared/ui";

export default function Page() {
  return (
    <RequireAccess permission={Permissions.ApiKey.View}>
      <DeveloperPage />
    </RequireAccess>
  );
}
