import prisma from "../db/prisma";
import { randomBytes, hash } from "node:crypto";
import { type Response, type Request } from "express";

export const getRefreshToken = async () => {
  const refreshToken = randomBytes(40).toString("hex");
  const hashedRefreshToken = hash("sha256", refreshToken);

  await prisma.refresh_Tokens.create({
    data: {
      Userid: "1",
      token: hashedRefreshToken,
      expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    },
  });

  return refreshToken;
};

export const clearRefreshToken = async (req: Request, res: Response) => {
  const oldRefreshToken = req.cookies.refresh_token;

  if (!oldRefreshToken) throw new Error("User not logged in.");

  const hashedToken = hash("sha256", oldRefreshToken);

  const found = await prisma.refresh_Tokens.findFirst({
    where: {
      token: hashedToken,
    },
  });

  if (!found) {
    res.clearCookie("refresh_token", { httpOnly: true });
    throw new Error("User not logged in");
  }

  const { expiresAt, revokedAt, Userid } = found;

  if (expiresAt <= new Date()) {
    res.clearCookie("refresh_token", { httpOnly: true });
    throw new Error("User not logged in");
  }

  if (revokedAt !== null) {
    await prisma.refresh_Tokens.updateMany({
      where: {
        Userid,
      },
      data: {
        revokedAt: new Date(),
      },
    });
  }

  await prisma.refresh_Tokens.update({
    where: {
      Userid,
    },
    data: {
      revokedAt: new Date(),
    },
  });

  // * clear cookie
  res.clearCookie("refresh_token", { httpOnly: true });
};
