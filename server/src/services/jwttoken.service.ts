import type { JsonObject } from "@prisma/client/runtime/client";
import jwt from "jsonwebtoken";

process.loadEnvFile();

const secret = process.env.JWT_SECRET;

if (!secret) throw new Error("Jwt secret not found.");

export const getToken = (payload: JsonObject) => {
  return jwt.sign(payload, secret);
};

export const verifyToken = (token: JsonObject) => {};
