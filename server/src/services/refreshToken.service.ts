import prisma from "../db/prisma";
import { randomBytes, hash } from "node:crypto";
import { type Response, type Request } from "express";
import { logoutAll } from "../utils/logout.utils";

// - getRefreshToken

export const getRefreshToken = async (req: Request, res: Response) => {
  const refreshToken = randomBytes(40).toString("hex");
  const hashedRefreshToken = hash("sha256", refreshToken);

  const agent: string = req.headers["user-agent"] ?? "unknown";
  const ipAddress: string = req.ip || req.socket.remoteAddress || "unknown";

  await prisma.refresh_Tokens.create({
    data: {
      Userid: "1",
      token: hashedRefreshToken,
      userAgent: agent,
      ip: ipAddress,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    },
  });

  return refreshToken;
};

// - Clear refresh token

export const clearRefreshToken = async (req: Request, res: Response) => {
  const found = await checkTokenExists(req, res);

  if (!found) {
    res.clearCookie("refresh_token", { httpOnly: true });
    throw new Error("User not logged in");
  }

  const { expiresAt, revokedAt, Userid, id } = found;

  if (expiresAt <= new Date()) {
    res.clearCookie("refresh_token", { httpOnly: true });
    throw new Error("User not logged in");
  }

  if (revokedAt !== null) {
    await logoutAll(Userid);
  }

  await prisma.refresh_Tokens.update({
    where: {
      id,
    },
    data: {
      revokedAt: new Date(),
    },
  });

  res.clearCookie("refresh_token", { httpOnly: true });
};

// - check valid refresh token

export const checkTokenExists = async (req: Request, res: Response) => {
  const oldRefreshToken = req.cookies?.refresh_token;

  if (!oldRefreshToken) throw new Error("User not logged in.");

  const hashedToken = hash("sha256", oldRefreshToken);

  const found = await prisma.refresh_Tokens.findFirst({
    where: {
      token: hashedToken,
    },
  });

  return found;
};
