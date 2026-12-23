import type { JwtPayload } from "jsonwebtoken";
import type { Role } from "../../../generated/prisma/enums";

export interface payloadType extends Omit<JwtPayload, "sub"> {
  sub: number;
  email: string;
  role: Role;
}
