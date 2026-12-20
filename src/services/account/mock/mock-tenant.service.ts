import type { TenantService } from "@/services/account/account.service";
import { clone, delay, MockError, nowIso } from "@/services/mock/helpers";
import { getDb, logAudit, mutateDb, nextId } from "@/services/mock/mock-db";

const ORIGIN = /^https?:\/\/[^\s/]+$/;

export const mockTenantService: TenantService = {
  async getTenant() {
    await delay();
    return clone(getDb().tenant);
  },

  async requestUpgrade(request) {
    await delay(200, 400);
    mutateDb(db => {
      db.upgradeRequests.push({ ...request, at: nowIso() });
      logAudit(
        db,
        "Upgrade requested",
        request.plan,
        request.message);
    });
  },

  async getSecurity() {
    await delay();
    return clone(getDb().security);
  },

  async saveSecurity(settings) {
    await delay(150, 300);
    return mutateDb(db => {
      if (settings.minPasswordLength < 8 || settings.minPasswordLength > 64)
        throw new MockError("PasswordLength", "Use a length between 8 and 64");
      if (settings.sessionHours < 1 || settings.sessionHours > 72)
        throw new MockError(
          "SessionHours",
          "Sessions last between 1 and 72 hours");
      db.security = { ...settings };
      logAudit(
        db,
        "Security updated",
        "Security settings");
      return clone(db.security);
    });
  },

  async listAudit() {
    await delay();
    return clone(getDb().audit);
  },

  async listApiKeys() {
    await delay();
    return clone(getDb().keys);
  },

  async createApiKey(name) {
    await delay(200, 400);
    return mutateDb(db => {
      const trimmed = name.trim();
      if (!trimmed) throw new MockError("NameRequired", "Give the key a name");
      const suffix = Math.random().toString(16).slice(2, 6);
      const key = {
        id: nextId(db, "key"),
        name: trimmed,
        prefix: `nk_live_${suffix}`,
        createdAt: nowIso(),
        lastUsedAt: null,
        revoked: false,
      };
      db.keys.unshift(key);
      logAudit(db, "API key created", trimmed);
      return {
        key: clone(key),
        secret: `${key.prefix}${Math.random().toString(16).slice(2, 18)}${Math.random().toString(16).slice(2, 18)}`,
      };
    });
  },

  async revokeApiKey(id) {
    await delay();
    mutateDb(db => {
      const key = db.keys.find(k => k.id === id);
      if (!key) throw new MockError("NotFound", "Key not found");
      key.revoked = true;
      logAudit(db, "API key revoked", key.name);
    });
  },

  async listOrigins() {
    await delay();
    return clone(getDb().origins);
  },

  async addOrigin(origin) {
    await delay();
    return mutateDb(db => {
      const value = origin.trim().replace(/\/+$/, "").toLowerCase();
      if (!ORIGIN.test(value))
        throw new MockError(
          "OriginInvalid",
          "Use an origin like https://www.example.com");
      if (db.origins.some(o => o.origin === value))
        throw new MockError("OriginTaken", "This origin is already allowed");
      const created = {
        id: nextId(db, "org"),
        origin: value,
        addedAt: nowIso(),
      };
      db.origins.push(created);
      logAudit(db, "Origin allowed", value);
      return clone(created);
    });
  },

  async removeOrigin(id) {
    await delay();
    mutateDb(db => {
      db.origins = db.origins.filter(o => o.id !== id);
      logAudit(db, "Origin removed", id);
    });
  },
};
