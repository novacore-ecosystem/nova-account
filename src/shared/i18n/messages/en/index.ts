import { suite } from "./suite";
import { login } from "./login";
import { invitation } from "./invitation";
import { tenant } from "./tenant";
import { team } from "./team";
import { common } from "./common";
import { shell } from "./shell";

export const en = { common, shell, team, tenant, login, invitation, suite } as const;
