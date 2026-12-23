import prisma from "../db/prisma";
import { checkPassword, hashPassword } from "../utils/hash.util";
import type { Request } from "express";

export const createUser = async (
  email: string,
  password: string,
  name: string,
) => {
  const existingUser = await prisma.user.findUnique({ where: { email } });
  if (existingUser) throw new Error("User already exists");

  const passwordHash = await hashPassword(password);

  return await prisma.user.create({
    data: { email, passwordHash, name },
  });
};

// - check if user exists in database.

export const checkUserExists = async (email: string, password: string) => {
  const user = await prisma.user.findUnique({
    where: { email },
    select: {
      id: true,
      name: true,
      email: true,
      passwordHash: true,
      role: true,
    },
  });

  //   dummy password hash used to compare dummy password and prevent timing attacks.
  const passwordHash = user
    ? user.passwordHash
    : "$2b$12$bOv.Y0DYVZKKKZIIAfJW9OuqaYuJCcQEnB.4MXOryuMDSSnfVfeJu";

  const validPassword = await checkPassword(passwordHash, password);

  //   login failed.
  if (!validPassword || !user) {
    const err = new Error("Invalid user or password") as Error & {
      statusCode?: number;
    };

    err.statusCode = 401;

    throw err;
  }

  const { passwordHash: _, ...safeUser } = user;

  return safeUser;
};

export const fetchUser = async (userId: number) => {
  const user = await prisma.user.findUnique({ where: { id: userId } });

  if (!user) throw new Error("user doesn't exist");
  const { passwordHash: _, ...safeUser } = user;

  return safeUser;
};

export const fetchSessions = async (req: Request) => {
  const user = req.session.userId;

  if (user === undefined) throw new Error("userId is required");

  const sessions = await prisma.session.findMany({
    where: {
      sess: {
        path: ["userId"],
        equals: user,
      },
      expire: { gt: new Date() },
    },
  });

  return sessions;
};

export const disposeSession = async (sessionId: string, userId: number) => {
  const { count } = await prisma.session.deleteMany({
    where: {
      sid: sessionId,
      sess: {
        path: ["userId"],
        equals: userId,
      },
    },
  });

  if (count == 0)
    return {
      success: false,
      msg: "Session doesn't exist or doesn't belong to you.",
    };
  return { success: true, msg: "successfully deleted" };
};
