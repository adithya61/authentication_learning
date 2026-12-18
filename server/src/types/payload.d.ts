import type { JwtPayload } from "jsonwebtoken";

export interface payloadType extends Omit<JwtPayload, "sub"> {
  sub: number;
  email: string;
}
