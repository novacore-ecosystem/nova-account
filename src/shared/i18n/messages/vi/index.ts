import { suite } from "./suite";
import { login } from "./login";
import { tenant } from "./tenant";
import { team } from "./team";
import type { en } from "@/shared/i18n/messages/en";
import { common } from "./common";
import { shell } from "./shell";
import type { Messages } from "@/shared/i18n/messages/types";

export const vi: Messages<typeof en> = {
  common,
  shell,
  team,
  tenant,
  login,
  suite,
};
