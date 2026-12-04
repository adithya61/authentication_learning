import { getErrorMessage } from "../utils/error.util";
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
import { getToken } from "../services/jwttoken.service";
import { reGenerateSession, saveSession } from "../config/session";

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

export const loginUserToken = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    const normalizedEmail = normalizeEmail(email);

    const loginData = await checkUserExists(normalizedEmail, password);

    // jwt.
    const payload = {
      sub: loginData.id,
      email: loginData.email,
    };

    const jwtToken = getToken(payload);

    return res.status(200).json({ jwtToken, message: "ok" });
  } catch (error: unknown) {
    const message = getErrorMessage(error);
    res.status(401).json({
      success: false,
      message,
    });
  }
};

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
    res.status(401).json({
      success: false,
      message,
    });
  }
};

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

export const getAllSessions = async (req: Request, res: Response) => {
  const sessions = await fetchSessions(req);

  return res.status(200).json(sessions);
};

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
