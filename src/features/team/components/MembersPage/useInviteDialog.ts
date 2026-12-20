"use client";

import { useEffect, useState } from "react";

import {
  useInviteMutation,
  useRolesQuery,
} from "@/features/team/api/team.queries";
import { errorMessage } from "@/shared/lib/error-message";
import { useToast } from "@/shared/toast";
import { useT } from "@/shared/i18n";

import type { InviteDialogProps } from "./InviteDialog";

export function useInviteDialog({ open, onClose }: InviteDialogProps) {
  const t = useT();
  const toast = useToast();
  const roles = useRolesQuery().data ?? [];
  const invite = useInviteMutation();
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [roleIds, setRoleIds] = useState<string[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!open) return;
    setEmail("");
    setName("");
    setRoleIds([]);
    setError("");
  }, [open]);

  const submit = async () => {
    try {
      await invite.mutateAsync({ email, name, roleIds });
      toast.success(t("team.inviteSent"), email);
      onClose();
    } catch (e) {
      setError(errorMessage(e));
    }
  };

  return {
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
  };
}
