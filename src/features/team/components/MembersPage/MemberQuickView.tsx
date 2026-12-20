"use client";

import Link from "next/link";
import { ExternalLink, Pencil } from "lucide-react";
import {
  Badge,
  Button,
  RelativeTime,
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@novacore-ecosystem/frontend-next-shadcn";

import { MemberAccessSummary } from "@/features/team/components/MembersPage/MemberAccessSummary";
import type { Member } from "@/services/account/account.types";
import { useT } from "@/shared/i18n";

interface MemberQuickViewProps {
  member: Member | null;
  onClose: () => void;
}

/** Side panel with the essentials of one member; the full page has more */
export function MemberQuickView({ member, onClose }: MemberQuickViewProps) {
  const t = useT();
  return (
    <Sheet open={!!member} onOpenChange={open => !open && onClose()}>
      <SheetContent
        side="right"
        className="w-full overflow-y-auto sm:w-[28rem]"
      >
        {member ? (
          <div className="space-y-5 p-4">
            <SheetHeader>
              <SheetTitle>{member.name}</SheetTitle>
              <p className="text-sm text-muted-foreground">{member.email}</p>
            </SheetHeader>
            <dl className="grid grid-cols-2 gap-3 text-sm">
              <div>
                <dt className="text-xs text-muted-foreground">
                  {t("team.colStatus")}
                </dt>
                <dd>
                  <Badge variant="secondary">{member.status}</Badge>
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">
                  {t("team.colLastSignIn")}
                </dt>
                <dd>
                  {member.lastSignInAt ? (
                    <RelativeTime date={member.lastSignInAt} />
                  ) : (
                    t("team.never")
                  )}
                </dd>
              </div>
              <div>
                <dt className="text-xs text-muted-foreground">
                  {t("team.joined")}
                </dt>
                <dd>
                  <RelativeTime date={member.createdAt} />
                </dd>
              </div>
            </dl>
            <MemberAccessSummary member={member} />
            <div className="flex gap-2 border-t border-border pt-3">
              <Link href={`/members/${member.id}`}>
                <Button size="sm" variant="outline">
                  <ExternalLink className="size-4" /> Open details
                </Button>
              </Link>
              <Link href={`/members/${member.id}?mode=edit`}>
                <Button size="sm">
                  <Pencil className="size-4" /> Edit access
                </Button>
              </Link>
            </div>
          </div>
        ) : null}
      </SheetContent>
    </Sheet>
  );
}
