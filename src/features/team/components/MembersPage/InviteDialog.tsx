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
  Input,
} from "@novacore-ecosystem/frontend-next-shadcn";

import {
  useInviteMutation,
  useRolesQuery,
} from "@/features/team/api/team.queries";
import { errorMessage } from "@/shared/lib/error-message";
import { useToast } from "@/shared/toast";
import { useT } from "@/shared/i18n";

interface InviteDialogProps {
  open: boolean;
  /** Shows the form without the means to send it */
  readOnly?: boolean;
  onClose: () => void;
}

export function InviteDialog({
  open,
  readOnly = false,
  onClose,
}: InviteDialogProps) {
  const t = useT();
  const toast = useToast();
  const roles = useRolesQuery().data ?? [];
  const invite = useInviteMutation();
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [roleIds, setRoleIds] = useState<string[]>([]);
  const [error, setError] = useState("");

  useEffect(
    () => {
      if (!open) return;
      setEmail("");
      setName("");
      setRoleIds([]);
      setError("");
    },
    [open]);

  const submit = async () => {
    try {
      await invite.mutateAsync({ email, name, roleIds });
      toast.success(t("team.inviteSent"), email);
      onClose();
    } catch (e) {
      setError(errorMessage(e));
    }
  };

  return (
    <Dialog open={open} onOpenChange={value => !value && onClose()}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{t("team.inviteTitle")}</DialogTitle>
          <DialogDescription>{t("team.inviteHint")}</DialogDescription>
        </DialogHeader>
        <div className="space-y-3 text-sm">
          <label className="block space-y-1">
            <span className="font-medium">{t("team.email")}</span>
            <Input
              value={email}
              disabled={readOnly}
              onChange={e => setEmail(e.target.value)}
            />
          </label>
          <label className="block space-y-1">
            <span className="font-medium">{t("team.nameOptional")}</span>
            <Input
              value={name}
              disabled={readOnly}
              onChange={e => setName(e.target.value)}
            />
          </label>
          <div className="max-h-56 space-y-1 overflow-y-auto">
            <span className="font-medium">Roles</span>
            {roles.map(r => (
              <label key={r.id} className="flex items-center gap-2">
                <Checkbox
                  disabled={readOnly}
                  checked={roleIds.includes(r.id)}
                  onCheckedChange={() =>
                    setRoleIds(list =>
                      list.includes(r.id)
                        ? list.filter(x => x !== r.id)
                        : [...list, r.id],
                    )
                  }
                />
                {r.name}
              </label>
            ))}
          </div>
          {error ? <p className="text-destructive">{error}</p> : null}
        </div>
        {readOnly ? (
          <p className="text-xs text-muted-foreground">
            {t("team.inviteNoPermission")}
          </p>
        ) : null}
        <DialogFooter>
          <Button variant="outline" onClick={onClose}>
            {readOnly ? t("team.close") : "Cancel"}
          </Button>
          {readOnly ? null : (
            <Button
              onClick={submit}
              disabled={!email.trim() || invite.isPending}
            >
              {t("team.sendInvite")}
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
