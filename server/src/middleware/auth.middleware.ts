import type { NextFunction, Request, Response } from "express";
import { verifyToken } from "../services/jwttoken.service";
import jwt from "jsonwebtoken";
import { getErrorMessage } from "../utils/error.util";
const { JsonWebTokenError } = jwt;
import { Role } from "../../../generated/prisma/enums";
import isPayloadType from "../utils/ispayloadType.utils";
import prisma from "../db/prisma";

process.loadEnvFile();

// display error message based on development or production.
const isDev = process.env.NODE_ENV === "development";

// -authenticate user.

export const authenticate = (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  const authHeader = req.headers.authorization;

  if (!authHeader) return res.status(401).json({ msg: "User not logged in" });

  const parts = authHeader.split(" ");
  if (parts.length !== 2)
    return res.status(401).json({
      msgs: "Wrong Authorization",
      ...(isDev && { meta: "bearer token length mismatch" }),
    });

  const [schema, token] = parts;

  if (schema !== "Bearer" || !token) {
    return res
      .status(401)
      .json({ msg: "Wrong Schema Type or user not logged in." });
  }

  try {
    const payload = verifyToken(token);
    if (!isPayloadType(payload)) {
      return res.status(401).json({ msg: "Invalid payload" });
    }
    req.user = payload;

    return next();
  } catch (err: unknown) {
    if (err instanceof JsonWebTokenError)
      return res.status(401).json({
        msg: "Invalid Token.",
        ...(isDev && { meta: getErrorMessage(err) }),
      });

    return res.status(500).json({
      msg: "internal server error.",
      ...(isDev && { meta: getErrorMessage(err) }),
    });
  }
};

// -Role Based access control: middleware factory.

export const authorize = (...roles: Role[]) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) return res.status(401).json({ msg: "Not logged in." });
    const user = req.user;

    if (roles.includes(user.role)) return next();

    return res.status(403).json({ msg: "forbidden" });
  };
};

// - authorize approved roles and also a single user who created the post not the whole group with role user.
type ownerLookup = (req: Request) => Promise<number | null | undefined>;
export const authorizeOwnerOr = (getOwner: ownerLookup, ...roles: Role[]) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) return res.status(401).json({ msg: "Not logged in." });

    const user = req.user;

    if (roles.includes(user.role)) return next();

    const ownerId = await getOwner(req);
    if (ownerId == null) return res.status(404).json({ msg: "not found" });

    if (ownerId === user.sub) next();

    return res.status(403).json({ msg: "forbidden" });
  };
};

// - can('permission') permission table used in production
export const can = (permission: string, getOwner?: ownerLookup) => {
  return async (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) return res.status(401).json({ msg: "user not logged in" });

    const user = req.user;

    const perms = await prisma.permissionTable.findMany({
      where: {
        role: user.role,
      },
      select: { permission: true },
    });

    if (!perms) return res.status(401).json({ msg: "user not logged in" });

    const permSet = new Set(perms.map((p) => p.permission));

    // a user will have create:post permission but a muted user wont be allowed to create posts
    // so for direct permissions without specifing any, own we allow them that is the
    // first condition here.
    if (permSet.has(permission) || permSet.has(`${permission}:any`)) return next();

    if (getOwner && permSet.has(`${permission}:own`)) {
      const authorId = await getOwner(req);

      if (authorId && authorId === user.sub) return next();
    }

    return res.status(403).json({ msg: "Forbidden" });
  };
};
