import type {
  TeamService,
  TenantService,
} from "./account/account.service";
import { mockTeamService } from "./account/mock/mock-team.service";
import { mockTenantService } from "./account/mock/mock-tenant.service";
import { realTeamService } from "./account/real/real-team.service";

export interface Services {
  team: TeamService;
  tenant: TenantService;
}

/**
 * `NEXT_PUBLIC_DATA_MODE=api` serves team and roles from the account service.
 * Tenant facts, plan, security, audit, keys and origins stay mock until their
 * backend exists
 */
const isApiMode = process.env.NEXT_PUBLIC_DATA_MODE === "api";

const services: Services = {
  team: isApiMode ? realTeamService : mockTeamService,
  tenant: mockTenantService,
};

export function getServices(): Services {
  return services;
}
