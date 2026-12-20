import type {
  TeamService,
  TenantService,
} from "@/services/account/account.service";
import { mockTeamService } from "@/services/account/mock/mock-team.service";
import { mockTenantService } from "@/services/account/mock/mock-tenant.service";

export interface Services {
  team: TeamService;
  tenant: TenantService;
}

/**
 * Single switch between transports. Only the mock set exists today; a real
 * set replaces entries one by one without touching features
 */
const services: Services = {
  team: mockTeamService,
  tenant: mockTenantService,
};

export function getServices(): Services {
  return services;
}
