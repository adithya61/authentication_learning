import type { Role } from "../../../generated/prisma/enums";
import prisma from "../db/prisma";

const TTL = 1000 * 60 * 5;
let cache: Map<Role, Set<string>> | null = null;
let expiresAt = 0;

export const getRolePermission = async (role: Role) => {
  const now = Date.now();

  console.log("cache status", !cache);

  if (!cache || now > expiresAt) {
    const nextCache = new Map<Role, Set<string>>();
    const permissions = await prisma.permissionTable.findMany({});
    for (const p of permissions) {
      if (!nextCache.has(p.role)) nextCache.set(p.role, new Set());
      nextCache.get(p.role)!.add(p.permission);
    }
    cache = nextCache;
    expiresAt = now + TTL;
  }

  return cache.get(role) ?? null;
};

// call this if role update happens.
export const invalidateCache = () => {
  console.log("invalidate cache logged");
  cache = null;
};
