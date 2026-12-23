import { getErrorMessage } from "../utils/error.util";
import { hash } from "node:crypto";
import {
  checkUserExists,
  createUser,
  disposeSession,
  fetchSessions,
  fetchUser,
} from "../services/userSession.service";
import { type Response, type Request } from "express";
import { normalizeEmail } from "../utils/normalize.utils";
import "express-session";
import { getToken, verifyToken } from "../services/jwttoken.service";
import { reGenerateSession, saveSession } from "../config/session";
import prisma from "../db/prisma";
import {
  checkTokenExists,
  clearRefreshToken,
  getRefreshToken,
} from "../services/refreshToken.service";
import jwt from "jsonwebtoken";
import type { payloadType } from "../types/payload";
import { logoutAll } from "../utils/logout.utils";
import isPayloadType from "../utils/ispayloadType.utils";

// - register user and update to db.

export const registerUser = async (req: Request, res: Response) => {
  try {
    const { email, password, name } = req.body;
    const normalizedEmail = normalizeEmail(email);

    const newUser = await createUser(normalizedEmail, password, name);

    res.status(201).json({ success: true, data: newUser });
  } catch (error: unknown) {
    const message = getErrorMessage(error);
    res.status(400).json({
      success: false,
      message,
    });
  }
};

// - express-session login.

export const loginUserSession = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    const normalizedEmail = normalizeEmail(email);

    const loginData = await checkUserExists(normalizedEmail, password);

    // express session.
    await reGenerateSession(req);
    // this mutation to session triggers express-session and checks if sid exists if yes then check sid from the db and move forward
    // if doesn't exist then create new sid and attach to connect.sid.
    req.session.userId = loginData.id;
    await saveSession(req);

    return res.status(200).json({ ...loginData, message: "ok" });
  } catch (error: unknown) {
    const message = getErrorMessage(error);
    res.status(401).json({
      success: false,
      message,
    });
  }
};

// - user dashboard

export const dashboard = async (req: Request, res: Response) => {
  try {
    const userId = req.session.userId;

    if (!userId)
      return res
        .status(401)
        .json({ success: false, message: "user not found" });

    const user = await fetchUser(userId);

    res.status(200).json({ user });
  } catch (error: unknown) {
    const message = getErrorMessage(error);
    return res.status(401).json({
      success: false,
      message,
    });
  }
};

// - logout user

export const logoutUser = (req: Request, res: Response) => {
  req.session.destroy((err) => {
    if (err) {
      return res
        .status(500)
        .json({ success: false, message: "Could not log out" });
    }

    res.clearCookie("connect.sid");
    return res
      .status(200)
      .json({ success: true, message: "Logged out successfully" });
  });
};

// - get all logged in sessions.

export const getAllSessions = async (req: Request, res: Response) => {
  const sessions = await fetchSessions(req);

  return res.status(200).json(sessions);
};

//  - kill one logged in session.

export const killSession = async (req: Request, res: Response) => {
  const userId = req.session.userId;

  if (userId === undefined)
    return res.status(500).json({ sucess: false, msg: " not logged in" });

  const { sessionId } = req.params;

  if (typeof sessionId != "string")
    return res.status(400).json({ msg: " Invalid sessionId " });

  const result = await disposeSession(sessionId, userId);

  if (!result.success)
    return res.status(404).json({
      success: false,
      msg: "session doesn't exist or user not logged in",
    });

  return res.status(200).json({ success: true, result });
};

// TODO: tokens controllers.

// - logout all token

export const killAll = async (req: Request, res: Response) => {
  const token = await checkTokenExists(req, res);
  if (!token) throw new Error("user not logged in");
  const id = token.Userid;

  res.clearCookie("refresh_token", { httpOnly: true });

  await logoutAll(id);

  return res.status(200).json({ msg: "Logged out of all Devices." });
};

// - Refresh token

export const refreshToken = async (req: Request, res: Response) => {
  try {
    await clearRefreshToken(req, res);

    const refreshToken = await getRefreshToken(req, res);
    res.cookie("refresh_token", refreshToken, { httpOnly: true });

    const authHeader = req.headers.authorization;

    if (!authHeader) return res.status(401).json({ msg: "User not logged in" });

    const token = authHeader.split(" ")[1];

    if (!token) return res.status(401).json({ msg: "User not logged in" });

    const payload = verifyToken(token);

    if (!isPayloadType(payload))
      return res.status(401).json({ msg: "Invalid user" });
    if (!payload || typeof payload === "string") {
      throw new Error("Invalid token payload");
    }

    const rawPayload = await fetchUser(payload.sub);

    const { name, id, ...rest } = rawPayload;

    const cleanPayload = { ...rest, sub: id };

    if (!isPayloadType(cleanPayload))
      return res.status(404).json({ msg: "Improper payload structure" });

    const accessToken = getToken(cleanPayload);

    return res.status(200).json({ msg: "ok", jwt: accessToken });
  } catch (error: unknown) {
    const message = getErrorMessage(error);
    res.status(401).json({ success: false, message });
  }
};

// - Login user with token

export const loginUserToken = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    const normalizedEmail = normalizeEmail(email);

    const loginData = await checkUserExists(normalizedEmail, password);

    // jwt.
    const payload = {
      sub: loginData.id,
      email: loginData.email,
      role: loginData.role,
    };

    const jwtToken = getToken(payload);

    // create refresh token.

    const refreshToken = await getRefreshToken(req, res);

    // set cookie with res.cookie()

    res.cookie("refresh_token", refreshToken, {
      httpOnly: true,
      expires: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
    });

    return res.status(200).json({ jwtToken, message: "ok" });
  } catch (error: unknown) {
    const message = getErrorMessage(error);
    return res.status(401).json({
      success: false,
      message,
    });
  }
};

// - Logout with refresh token.

export const logoutToken = async (req: Request, res: Response) => {
  await clearRefreshToken(req, res);

  return res.status(200).json({ msg: "Logout successful" });
};

// - getposts

export const getPosts = async (req: Request, res: Response) => {
  try {
    const posts = await prisma.post.findMany();
    return posts;
  } catch (error: unknown) {
    return getErrorMessage(error);
  }
};

// - createposts

export const createPost = async (req: Request, res: Response) => {
  try {
    const { text } = req.body;
    const id = req.user?.sub;

    if (!id) return res.status(401).json({ msg: "unauthorized" });

    await prisma.post.create({
      data: {
        text,
        author: { connect: { id } },
      },
    });
    return res.status(200).json({ msg: "post successfully created" });
  } catch (error: unknown) {
    return getErrorMessage(error);
  }
};

export const deletePost = async (req: Request, res: Response) => {
  const { id } = req.params;

  if (typeof id !== "string" || !id)
    return res.status(404).json({ msg: "post not found" });

  await prisma.post.delete({
    where: {
      id,
    },
  });

  return res.status(200).json({ msg: "Post Deleted successfully" });
};

export const getUsers = async (req: Request, res: Response) => {
  const users = await prisma.user.findMany({});
  console.log(users);
  if (!users) return res.status(404).json({ msg: "users not found" });

  return res.status(200).json({ users });
};

export const updateRole = async (req: Request, res: Response) => {
  const { role } = req.body;
  const id = Number(req.params.id);

  if (!role || !id) return res.status(401).json({ msg: "invalid role" });

  await prisma.user.update({
    where: {
      id,
    },
    data: {
      role,
    },
  });

  return res.status(200).json({ msg: "role updated successfully" });
};
