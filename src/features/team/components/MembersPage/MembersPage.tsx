"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, MoreHorizontal, UserPlus } from "lucide-react";
import {
  Badge,
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  EmptyState,
  ErrorState,
  Input,
  LoadingState,
  PageHeader,
  Pagination,
  RelativeTime,
  Select,
  StatCard,
  StatCardRow,
} from "@novacore-ecosystem/frontend-next-shadcn";

import {
  useApproveMutation,
  useDisableMutation,
  useMembersQuery,
  useMemberStatsQuery,
  useRemoveMemberMutation,
  useResendMutation,
  useRolesQuery,
} from "@/features/team/api/team.queries";
import { InviteDialog } from "@/features/team/components/MembersPage/InviteDialog";
import { MemberQuickView } from "@/features/team/components/MembersPage/MemberQuickView";
import type { Member, MemberStatus } from "@/services/account/account.types";
import { useCan } from "@/shared/auth";
import { Permissions } from "@/shared/authorization/permissions";
import { errorMessage } from "@/shared/lib/error-message";
import { useToast } from "@/shared/toast";
import { ViewOnlyBadge } from "@/shared/ui";

const STATUS_VARIANT: Record<
  MemberStatus,
  "success" | "warning" | "info" | "secondary"
> = {
  Active: "success",
  Pending: "warning",
  Invited: "info",
  Disabled: "secondary",
};

const VISIBLE_ROLES = 2;
const NO_RIGHTS = "You do not have permission for this";

export function MembersPage() {
  const router = useRouter();
  const toast = useToast();
  const canManage = useCan()(Permissions.User.Manage);
  const roles = useRolesQuery().data ?? [];
  const stats = useMemberStatsQuery().data;
  const approve = useApproveMutation();
  const disable = useDisableMutation();
  const resend = useResendMutation();
  const remove = useRemoveMemberMutation();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<MemberStatus | "">("");
  const [roleId, setRoleId] = useState("");
  const [pageNumber, setPageNumber] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [inviting, setInviting] = useState(false);
  const [viewing, setViewing] = useState<Member | null>(null);
  const [removing, setRemoving] = useState<Member | null>(null);
  const members = useMembersQuery({
    search,
    status,
    roleId,
    pageNumber,
    pageSize,
  });
  const page = members.data;

  const filter = (apply: () => void) => {
    apply();
    setPageNumber(1);
  };

  const run = async (action: () => Promise<unknown>, done: string) => {
    try {
      await action();
      toast.success(done);
    } catch (error) {
      toast.error("Could not complete", errorMessage(error));
    }
  };

  const roleName = (id: string) => roles.find(r => r.id === id)?.name ?? id;

  return (
    <>
      <PageHeader
        title="Team members"
        description="People who can sign in to your workspace. Access comes from roles, within what your plan allows."
        actions={
          <div className="flex items-center gap-2">
            {canManage ? null : <ViewOnlyBadge />}
            <Button size="sm" onClick={() => setInviting(true)}>
              <UserPlus className="size-4" /> Invite member
            </Button>
          </div>
        }
      />

      <StatCardRow className="mb-4">
        <StatCard label="Total members" value={stats?.total ?? "-"} />
        <StatCard label="Active" value={stats?.active ?? "-"} tone="success" />
        <StatCard
          label="Waiting (pending or invited)"
          value={stats ? stats.pending + stats.invited : "-"}
          tone="warning"
        />
        <StatCard label="Disabled" value={stats?.disabled ?? "-"} />
      </StatCardRow>

      <div className="mb-4 flex flex-wrap items-center gap-2">
        <Input
          aria-label="Search members"
          placeholder="Search by name or email"
          className="max-w-xs"
          value={search}
          onChange={event => filter(() => setSearch(event.target.value))}
        />
        <Select
          className="w-44"
          value={status || "all"}
          onValueChange={value =>
            filter(() =>
              setStatus(value === "all" ? "" : (value as MemberStatus)),
            )
          }
          options={[
            { value: "all", label: "Any status" },
            { value: "Active", label: "Active" },
            { value: "Pending", label: "Pending approval" },
            { value: "Invited", label: "Invited" },
            { value: "Disabled", label: "Disabled" },
          ]}
        />
        <Select
          className="w-52"
          value={roleId || "all"}
          onValueChange={value =>
            filter(() => setRoleId(value === "all" ? "" : value))
          }
          options={[
            { value: "all", label: "Any role" },
            ...roles.map(r => ({ value: r.id, label: r.name })),
          ]}
        />
      </div>

      {members.isLoading ? <LoadingState /> : null}
      {members.isError ? (
        <ErrorState onRetry={() => void members.refetch()} />
      ) : null}
      {page && page.items.length === 0 ? (
        <EmptyState
          title="No members match"
          description="Try a different search or filter."
        />
      ) : null}

      {page && page.items.length > 0 ? (
        <div className="space-y-3">
          <div className="overflow-x-auto rounded-lg border border-border bg-card">
            <table className="w-full min-w-[44rem] text-sm">
              <thead className="border-b border-border text-left text-xs text-muted-foreground">
                <tr>
                  <th className="px-3 py-2 font-medium">Member</th>
                  <th className="hidden px-3 py-2 font-medium md:table-cell">
                    Roles
                  </th>
                  <th className="px-3 py-2 font-medium">Status</th>
                  <th className="hidden px-3 py-2 font-medium sm:table-cell">
                    Last sign-in
                  </th>
                  <th className="w-20 px-3 py-2" />
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {page.items.map(m => (
                  <tr key={m.id} className="hover:bg-accent/40">
                    <td className="px-3 py-2">
                      <Link
                        href={`/members/${m.id}`}
                        className="font-medium hover:underline"
                      >
                        {m.name}
                      </Link>
                      <p className="text-xs text-muted-foreground">{m.email}</p>
                    </td>
                    <td className="hidden px-3 py-2 md:table-cell">
                      <div className="flex flex-wrap items-center gap-1">
                        {m.roleIds.length === 0 ? (
                          <span className="text-muted-foreground">No role</span>
                        ) : null}
                        {m.roleIds.slice(0, VISIBLE_ROLES).map(id => (
                          <Badge key={id} variant="outline">
                            {roleName(id)}
                          </Badge>
                        ))}
                        {m.roleIds.length > VISIBLE_ROLES ? (
                          <Badge
                            variant="secondary"
                            title={m.roleIds
                              .slice(VISIBLE_ROLES)
                              .map(roleName)
                              .join(", ")}
                          >
                            +{m.roleIds.length - VISIBLE_ROLES}
                          </Badge>
                        ) : null}
                      </div>
                    </td>
                    <td className="px-3 py-2">
                      <Badge variant={STATUS_VARIANT[m.status]}>
                        {m.status}
                      </Badge>
                    </td>
                    <td className="hidden px-3 py-2 text-muted-foreground sm:table-cell">
                      {m.lastSignInAt ? (
                        <RelativeTime date={m.lastSignInAt} />
                      ) : (
                        "Never"
                      )}
                    </td>
                    <td className="px-3 py-2">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          type="button"
                          aria-label={`Quick view of ${m.name}`}
                          title="Quick view"
                          onClick={() => setViewing(m)}
                          className="rounded p-1 hover:bg-accent"
                        >
                          <Eye className="size-4" />
                        </button>
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <button
                              type="button"
                              aria-label={`Actions for ${m.name}`}
                              className="rounded p-1 hover:bg-accent"
                            >
                              <MoreHorizontal className="size-4" />
                            </button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end">
                            <DropdownMenuItem
                              onSelect={() => router.push(`/members/${m.id}`)}
                            >
                              View details
                            </DropdownMenuItem>
                            <DropdownMenuItem
                              onSelect={() =>
                                router.push(`/members/${m.id}?mode=edit`)
                              }
                            >
                              Change access
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            {canManage ? null : (
                              <DropdownMenuLabel className="text-xs font-normal text-muted-foreground">
                                {NO_RIGHTS}
                              </DropdownMenuLabel>
                            )}
                            {m.status === "Pending" ? (
                              <DropdownMenuItem
                                disabled={!canManage}
                                onSelect={() =>
                                  run(
                                    () => approve.mutateAsync(m.id),
                                    `${m.name} approved`)
                                }
                              >
                                Approve
                              </DropdownMenuItem>
                            ) : null}
                            {m.status === "Invited" ? (
                              <DropdownMenuItem
                                disabled={!canManage}
                                onSelect={() =>
                                  run(
                                    () => resend.mutateAsync(m.id),
                                    "Invitation sent again")
                                }
                              >
                                Resend invitation
                              </DropdownMenuItem>
                            ) : null}
                            {m.status === "Active" ||
                            m.status === "Disabled" ? (
                              <DropdownMenuItem
                                disabled={!canManage}
                                onSelect={() =>
                                  run(
                                    () =>
                                      disable.mutateAsync({
                                        id: m.id,
                                        disabled: m.status === "Active",
                                      }),
                                    m.status === "Active"
                                      ? `${m.name} disabled`
                                      : `${m.name} enabled`)
                                }
                              >
                                {m.status === "Active" ? "Disable" : "Enable"}
                              </DropdownMenuItem>
                            ) : null}
                            <DropdownMenuItem
                              disabled={!canManage}
                              onSelect={() => setRemoving(m)}
                            >
                              Remove
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination
            pageNumber={page.pageNumber}
            pageSize={page.pageSize}
            totalRows={page.total}
            onPaginationChange={state => {
              setPageNumber(state.pageSize === pageSize ? state.pageNumber : 1);
              setPageSize(state.pageSize);
            }}
          />
        </div>
      ) : null}

      <InviteDialog
        open={inviting}
        readOnly={!canManage}
        onClose={() => setInviting(false)}
      />
      <MemberQuickView member={viewing} onClose={() => setViewing(null)} />

      <Dialog
        open={!!removing}
        onOpenChange={open => !open && setRemoving(null)}
      >
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Remove {removing?.name}?</DialogTitle>
            <DialogDescription>
              They lose access to every app right away. This cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setRemoving(null)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={async () => {
                if (!removing) return;
                await run(
                  () => remove.mutateAsync(removing.id),
                  `${removing.name} removed`);
                setRemoving(null);
              }}
            >
              Remove
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
