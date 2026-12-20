"use client";

import { useEffect, useMemo, useState } from "react";
import { Checkbox } from "@novacore-ecosystem/frontend-next-shadcn";

import type { Member, Role } from "@/services/account/account.types";
import { errorMessage } from "@/shared/lib/error-message";
import { GuardedButton } from "@/shared/ui";

interface MemberRolesEditorProps {
  member: Member;
  roles: Role[];
  held: Set<string>;
  readOnly: boolean;
  onSave: (grantRoleIds: string[], revokeRoleIds: string[]) => Promise<void>;
}

/** Role assignment of one member; saves only the roles added or removed */
export function MemberRolesEditor({
  member,
  roles,
  held,
  readOnly,
  onSave,
}: MemberRolesEditorProps) {
  const [selected, setSelected] = useState<string[]>(member.roleIds);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => setSelected(member.roleIds), [member.roleIds]);

  const grant = useMemo(
    () => selected.filter(id => !member.roleIds.includes(id)),
    [selected, member.roleIds]);
  const revoke = useMemo(
    () => member.roleIds.filter(id => !selected.includes(id)),
    [selected, member.roleIds]);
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

  return (
    <div className="space-y-3">
      <div className="max-h-80 space-y-1 overflow-y-auto rounded-lg border border-border bg-card p-3">
        {roles.map(r => {
          const locked =
            readOnly || (beyondYou(r) && !member.roleIds.includes(r.id));
          return (
            <label
              key={r.id}
              className={`flex items-start gap-2 text-sm ${locked ? "opacity-60" : ""}`}
            >
              <Checkbox
                disabled={locked}
                checked={selected.includes(r.id)}
                onCheckedChange={() =>
                  setSelected(list =>
                    list.includes(r.id)
                      ? list.filter(x => x !== r.id)
                      : [...list, r.id],
                  )
                }
              />
              <span>
                <span className="font-medium">{r.name}</span>
                <span className="ml-2 text-xs text-muted-foreground">
                  {r.permissions.length} permissions
                </span>
                <span className="block text-xs text-muted-foreground">
                  {beyondYou(r) && !member.roleIds.includes(r.id)
                    ? "Includes permissions you do not hold"
                    : r.description}
                </span>
              </span>
            </label>
          );
        })}
      </div>
      {error ? <p className="text-sm text-destructive">{error}</p> : null}
      <div className="flex items-center gap-2">
        <span className="text-sm text-muted-foreground">
          {dirty
            ? `${grant.length} to add, ${revoke.length} to remove`
            : "No changes in roles"}
        </span>
        <GuardedButton
          size="sm"
          className="ml-auto"
          allowed={!readOnly}
          reason="Needs permission to manage the team"
          disabled={!dirty || saving}
          onClick={() => void save()}
        >
          {saving ? "Saving..." : "Save roles"}
        </GuardedButton>
      </div>
    </div>
  );
}
