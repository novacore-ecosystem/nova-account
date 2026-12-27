/** What the invitation link carries */
export interface InvitationLink {
  /** Tenant key; null when the link belongs to no tenant */
  tenantCode: string | null;
  /** Invited email */
  email: string;
  /** One-time token of the invitation */
  code: string;
  /** Whether the account already exists and may keep its password */
  hasAccount: boolean;
}
