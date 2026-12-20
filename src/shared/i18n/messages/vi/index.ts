import { suite } from "@/shared/i18n/messages/vi/suite";
import { login } from "@/shared/i18n/messages/vi/login";
import { tenant } from "@/shared/i18n/messages/vi/tenant";
import { team } from "@/shared/i18n/messages/vi/team";
import type { en } from "@/shared/i18n/messages/en";
import { common } from "@/shared/i18n/messages/vi/common";
import { shell } from "@/shared/i18n/messages/vi/shell";
import type { Messages } from "@/shared/i18n/messages/types";

export const vi: Messages<typeof en> = {
  common,
  shell,
  team,
  tenant,
  login,
  suite,
};
