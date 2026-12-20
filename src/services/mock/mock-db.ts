import type {
  AllowedOrigin,
  ApiKey,
  AuditEvent,
  Member,
  Role,
  SecuritySettings,
  TenantInfo,
} from "@/services/account/account.types";
import {
  seedAudit,
  seedKeys,
  seedMembers,
  seedOrigins,
  seedRoles,
  seedSecurity,
  seedTenant,
} from "@/services/account/mock/seed";

export interface MockDb {
  schema: number;
  seq: number;
  actor: string;
  tenant: TenantInfo;
  members: Member[];
  roles: Role[];
  security: SecuritySettings;
  audit: AuditEvent[];
  keys: ApiKey[];
  origins: AllowedOrigin[];
  upgradeRequests: { plan: string; message: string; at: string }[];
}

export const MOCK_DB_STORAGE_KEY = "nova-account.mock-db";
const SCHEMA_VERSION = 1;

let current: MockDb | null = null;
let saveTimer: ReturnType<typeof setTimeout> | null = null;

function createSeed(): MockDb {
  return {
    schema: SCHEMA_VERSION,
    seq: 100,
    actor: "Mina Tran",
    tenant: seedTenant(),
    members: seedMembers(),
    roles: seedRoles(),
    security: seedSecurity(),
    audit: seedAudit(),
    keys: seedKeys(),
    origins: seedOrigins(),
    upgradeRequests: [],
  };
}

function readStored(): MockDb | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(MOCK_DB_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as MockDb;
    return parsed.schema === SCHEMA_VERSION ? parsed : null;
  } catch {
    return null;
  }
}

function persist(db: MockDb): void {
  if (typeof window === "undefined") return;
  if (saveTimer) clearTimeout(saveTimer);
  saveTimer = setTimeout(
    () => {
      try {
        window.localStorage.setItem(MOCK_DB_STORAGE_KEY, JSON.stringify(db));
      } catch {
      // Storage full or blocked: state still lives for this page view
      }
    },
    150);
}

export function getDb(): MockDb {
  if (current) return current;
  current = readStored() ?? createSeed();
  return current;
}

/** Applies a change and schedules persistence */
export function mutateDb<T>(change: (db: MockDb) => T): T {
  const db = getDb();
  const result = change(db);
  persist(db);
  return result;
}

export function resetDb(): void {
  current = createSeed();
  if (typeof window !== "undefined")
    window.localStorage.removeItem(MOCK_DB_STORAGE_KEY);
  persist(current);
}

export function nextId(db: MockDb, prefix: string): string {
  db.seq += 1;
  return `${prefix}-${db.seq.toString(36).padStart(4, "0")}`;
}

export function logAudit(
  db: MockDb,
  action: string,
  target: string,
  detail = ""): void {
  db.audit.unshift({
    id: nextId(db, "aud"),
    at: new Date().toISOString(),
    actor: db.actor,
    action,
    target,
    detail,
  });
}
