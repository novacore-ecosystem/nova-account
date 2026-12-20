"use client";

import { useEffect, useState } from "react";
import {
  Button,
  Checkbox,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@novacore-ecosystem/frontend-next-shadcn";

import {
  useMemberAccessMutation,
  useRolesQuery,
} from "@/features/team/api/team.queries";
import type { Member } from "@/services/account/account.types";
import { useSessionUser } from "@/shared/auth";
import { errorMessage } from "@/shared/lib/error-message";
import { useToast } from "@/shared/toast";

interface MemberAccessDialogProps {
  member: Member | null;
  onClose: () => void;
}

/** Roles of one member; the backend rejects anything outside the tenant scope */
export function MemberAccessDialog({
  member,
  onClose,
}: MemberAccessDialogProps) {
  const toast = useToast();
  const user = useSessionUser();
  const roles = useRolesQuery().data ?? [];
  const save = useMemberAccessMutation();
  const [roleIds, setRoleIds] = useState<string[]>([]);
  const [error, setError] = useState("");

  useEffect(
    () => {
      setRoleIds(member?.roleIds ?? []);
      setError("");
    },
    [member]);

  const held = new Set(user.permissions);
  const beyondYou = (roleId: string) =>
    roles.find(r => r.id === roleId)?.permissions.some(p => !held.has(p)) ??
    false;

  const submit = async () => {
    if (!member) return;
    try {
      await save.mutateAsync({
        id: member.id,
        roleIds,
        extraPermissions: member.extraPermissions,
        granter: user.permissions,
      });
      toast.success(`Access updated for ${member.name}`);
      onClose();
    } catch (e) {
      setError(errorMessage(e));
    }
  };

  return (
    <Dialog open={!!member} onOpenChange={open => !open && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Access for {member?.name}</DialogTitle>
          <DialogDescription>
            You can only give roles whose permissions you hold yourself.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-2 text-sm">
          {roles.map(r => {
            const locked = beyondYou(r.id);
            return (
              <label
                key={r.id}
                className={`flex items-start gap-2 ${locked ? "opacity-50" : ""}`}
              >
                <Checkbox
                  disabled={locked}
                  checked={roleIds.includes(r.id)}
                  onCheckedChange={() =>
                    setRoleIds(list =>
                      list.includes(r.id)
                        ? list.filter(x => x !== r.id)
                        : [...list, r.id],
                    )
                  }
                />
                <span>
                  <span className="font-medium">{r.name}</span>
                  <span className="block text-xs text-muted-foreground">
                    {locked
                      ? "Includes permissions you do not hold"
                      : r.description}
                  </span>
                </span>
              </label>
            );
          })}
          {error ? <p className="text-destructive">{error}</p> : null}
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={submit} disabled={save.isPending}>
            Save
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
