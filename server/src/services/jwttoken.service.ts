import jwt from "jsonwebtoken";
import type { payloadType } from "../types/payload";

process.loadEnvFile();

const secret = process.env.JWT_SECRET;

if (!secret) throw new Error("Jwt secret not found.");

export const getToken = (payload: payloadType) => {
  return jwt.sign(payload, secret, { algorithm: "HS256", expiresIn: "6h" });
};

export const verifyToken = (token: string) => {
  return jwt.verify(token, secret, {
    algorithms: ["HS256"],
  });
};

// - used for refresh flow.
export const verifyExpiredToken = (token: string) => {
  return jwt.verify(token, secret, {
    algorithms: ["HS256"],
    ignoreExpiration: true,
  });
};
