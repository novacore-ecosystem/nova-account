"use client";

import { useMemo, useState } from "react";
import { MoreHorizontal, UserPlus } from "lucide-react";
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
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  EmptyState,
  ErrorState,
  Input,
  LoadingState,
  PageHeader,
  RelativeTime,
  Select,
} from "@novacore-ecosystem/frontend-next-shadcn";

import {
  useApproveMutation,
  useDisableMutation,
  useMembersQuery,
  useRemoveMemberMutation,
  useResendMutation,
  useRolesQuery,
} from "@/features/team/api/team.queries";
import { InviteDialog } from "@/features/team/components/MembersPage/InviteDialog";
import { MemberAccessDialog } from "@/features/team/components/MembersPage/MemberAccessDialog";
import type { Member, MemberStatus } from "@/services/account/account.types";
import { useCan } from "@/shared/auth";
import { Permissions } from "@/shared/authorization/permissions";
import { errorMessage } from "@/shared/lib/error-message";
import { useToast } from "@/shared/toast";

const STATUS_VARIANT: Record<
  MemberStatus,
  "success" | "warning" | "info" | "secondary"
> = {
  Active: "success",
  Pending: "warning",
  Invited: "info",
  Disabled: "secondary",
};

export function MembersPage() {
  const toast = useToast();
  const canManage = useCan()(Permissions.User.Manage);
  const members = useMembersQuery();
  const roles = useRolesQuery().data ?? [];
  const approve = useApproveMutation();
  const disable = useDisableMutation();
  const resend = useResendMutation();
  const remove = useRemoveMemberMutation();
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("");
  const [inviting, setInviting] = useState(false);
  const [editing, setEditing] = useState<Member | null>(null);
  const [removing, setRemoving] = useState<Member | null>(null);

  const rows = useMemo(
    () => {
      const term = search.trim().toLowerCase();
      return (members.data ?? []).filter(
        m =>
          (!status || m.status === status) &&
        (!term ||
          m.name.toLowerCase().includes(term) ||
          m.email.toLowerCase().includes(term)),
      );
    },
    [members.data, search, status]);

  const run = async (action: () => Promise<unknown>, done: string) => {
    try {
      await action();
      toast.success(done);
    } catch (error) {
      toast.error("Could not complete", errorMessage(error));
    }
  };

  const roleNames = (m: Member) =>
    m.roleIds
      .map(id => roles.find(r => r.id === id)?.name)
      .filter(Boolean)
      .join(", ") || "No role";

  return (
    <>
      <PageHeader
        title="Team members"
        description="People who can sign in to your workspace. Access comes from roles, within what your plan allows."
        actions={
          <Button
            size="sm"
            disabled={!canManage}
            onClick={() => setInviting(true)}
          >
            <UserPlus className="size-4" /> Invite member
          </Button>
        }
      />
      <div className="mb-4 flex flex-wrap items-center gap-2">
        <Input
          aria-label="Search members"
          placeholder="Search by name or email"
          className="max-w-xs"
          value={search}
          onChange={event => setSearch(event.target.value)}
        />
        <Select
          className="w-40"
          value={status || "all"}
          onValueChange={value => setStatus(value === "all" ? "" : value)}
          options={[
            { value: "all", label: "Any status" },
            { value: "Active", label: "Active" },
            { value: "Pending", label: "Pending approval" },
            { value: "Invited", label: "Invited" },
            { value: "Disabled", label: "Disabled" },
          ]}
        />
      </div>

      {members.isLoading ? <LoadingState /> : null}
      {members.isError ? (
        <ErrorState onRetry={() => void members.refetch()} />
      ) : null}
      {members.data && rows.length === 0 ? (
        <EmptyState
          title="No members match"
          description="Try a different search or filter."
        />
      ) : null}

      {rows.length > 0 ? (
        <div className="overflow-x-auto rounded-lg border border-border bg-card">
          <table className="w-full min-w-[40rem] text-sm">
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
                <th className="w-10 px-3 py-2" />
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {rows.map(m => (
                <tr key={m.id} className="hover:bg-accent/40">
                  <td className="px-3 py-2">
                    <p className="font-medium">{m.name}</p>
                    <p className="text-xs text-muted-foreground">{m.email}</p>
                  </td>
                  <td className="hidden px-3 py-2 md:table-cell">
                    {roleNames(m)}
                  </td>
                  <td className="px-3 py-2">
                    <Badge variant={STATUS_VARIANT[m.status]}>{m.status}</Badge>
                  </td>
                  <td className="hidden px-3 py-2 text-muted-foreground sm:table-cell">
                    {m.lastSignInAt ? (
                      <RelativeTime date={m.lastSignInAt} />
                    ) : (
                      "Never"
                    )}
                  </td>
                  <td className="px-3 py-2 text-right">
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
                          disabled={!canManage}
                          onSelect={() => setEditing(m)}
                        >
                          Change access
                        </DropdownMenuItem>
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
                        {m.status === "Active" || m.status === "Disabled" ? (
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
                        <DropdownMenuSeparator />
                        <DropdownMenuItem
                          disabled={!canManage}
                          onSelect={() => setRemoving(m)}
                        >
                          Remove
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}

      <InviteDialog open={inviting} onClose={() => setInviting(false)} />
      <MemberAccessDialog member={editing} onClose={() => setEditing(null)} />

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
