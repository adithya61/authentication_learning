import { Role } from "../../../generated/prisma/enums";
import type { payloadType } from "../types/payload";

const VALID_ROLES = new Set<string>(Object.values(Role));

// - the payload is checked against this type so that it matches the custom user defined 'payloadType'

function isPayloadType(payload: unknown): payload is payloadType {
  if (typeof payload !== "object" || payload === null) return false;

  const p = payload as Record<string, unknown>;
  return (
    typeof p.sub === "number" &&
    typeof p.email === "string" &&
    typeof p.role === "string" &&
    VALID_ROLES.has(p.role)
  );
}

export default isPayloadType;
