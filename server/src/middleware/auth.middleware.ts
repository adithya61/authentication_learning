import type { NextFunction, Request, Response } from "express";
import { verifyToken } from "../services/jwttoken.service";
import jwt from "jsonwebtoken";
import { getErrorMessage } from "../utils/error.util";
const { JsonWebTokenError } = jwt;

process.loadEnvFile();

// display error message based on development or production.
const isDev = process.env.NODE_ENV === "development";

console.log(isDev, "environment");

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

  console.log("lets goooooo");

  const [schema, token] = parts;

  if (schema !== "Bearer" || !token) {
    console.log("hit");
    return res.status(401).json({ msg: "Wrong Schema Type" });
  }

  try {
    const payload = verifyToken(token);
    if (
      typeof payload === "object" &&
      payload !== null &&
      "sub" in payload &&
      "email" in payload
    )
      req.user = payload;
    else return res.status(401).json({ msg: "invalid payload" });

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
