"use client";

import { useEffect, useMemo, useState } from "react";

import type { Role } from "@/services/account/account.types";
import { errorMessage } from "@/shared/lib/error-message";

import type { MemberRolesEditorProps } from "./MemberRolesEditor";

export function useMemberRolesEditor({
  member,
  held,
  onSave,
}: MemberRolesEditorProps) {
  const [selected, setSelected] = useState<string[]>(member.roleIds);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => setSelected(member.roleIds), [member.roleIds]);

  const grant = useMemo(
    () => selected.filter(id => !member.roleIds.includes(id)),
    [selected, member.roleIds],
  );
  const revoke = useMemo(
    () => member.roleIds.filter(id => !selected.includes(id)),
    [selected, member.roleIds],
  );
  const dirty = grant.length + revoke.length > 0;

  const beyondYou = (role: Role) => role.permissions.some(p => !held.has(p));

  const save = async () => {
    setError("");
    setSaving(true);
    try {
      await onSave(grant, revoke);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setSaving(false);
    }
  };

  return {
    selected,
    setSelected,
    saving,
    error,
    grant,
    revoke,
    dirty,
    beyondYou,
    save,
  };
}
