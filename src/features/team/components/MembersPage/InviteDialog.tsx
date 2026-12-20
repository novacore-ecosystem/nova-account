"use client";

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

import { useT } from "@/shared/i18n";
import { useInviteDialog } from "./useInviteDialog";

export interface InviteDialogProps {
  open: boolean;
  /** Shows the form without the means to send it */
  readOnly?: boolean;
  onClose: () => void;
}

export function InviteDialog(props: InviteDialogProps) {
  const t = useT();
  const { open, readOnly = false, onClose } = props;
  const {
    roles,
    invite,
    email,
    setEmail,
    name,
    setName,
    roleIds,
    setRoleIds,
    error,
    submit,
  } = useInviteDialog(props);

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
