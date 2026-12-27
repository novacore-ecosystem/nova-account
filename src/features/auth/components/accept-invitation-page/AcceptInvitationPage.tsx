"use client";

import Link from "next/link";

import type { InvitationLink } from "./accept-invitation-page.types";
import { InvitationForm } from "./components";
import { AuthShell } from "@/features/auth/shared";
import { useT } from "@/shared/i18n";

interface AcceptInvitationPageProps {
  /** App code the tenant is looked up with; null when the env fixes it */
  tenantAppCode: string | null;
  /** Content of the opened link; null when the link is incomplete */
  invitation: InvitationLink | null;
}

export function AcceptInvitationPage({
  tenantAppCode,
  invitation,
}: AcceptInvitationPageProps) {
  const t = useT();
  const hint = invitation?.hasAccount
    ? t("invitation.existingHint")
    : t("invitation.hint");

  return (
    <AuthShell title={t("invitation.title")} hint={hint}>
      {invitation ? (
        <InvitationForm
          tenantAppCode={tenantAppCode}
          invitation={invitation}
        />
      ) : (
        <p role="alert" className="text-sm text-destructive">{t("invitation.invalidLink")}</p>
      )}
      <Link href="/login" className="block text-sm text-primary hover:underline">
        {t("invitation.backToSignIn")}
      </Link>
    </AuthShell>
  );
}
