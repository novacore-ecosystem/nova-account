import { MembersPage } from "@/features/team";
import { Permissions } from "@/shared/authorization/permissions";
import { RequireAccess } from "@/shared/ui";

export default function Page() {
  return (
    <RequireAccess permission={Permissions.Account.View}>
      <MembersPage />
    </RequireAccess>
  );
}
