import { MemberDetailPage } from "@/features/team";
import { Permissions } from "@/shared/authorization/permissions";
import { RequireAccess } from "@/shared/ui";

export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return (
    <RequireAccess permission={Permissions.Account.View}>
      <MemberDetailPage id={id} />
    </RequireAccess>
  );
}
