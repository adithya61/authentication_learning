import {
  dashboard,
  getAllSessions,
  killAll,
  killSession,
  loginUserSession,
  loginUserToken,
  logoutToken,
  logoutUser,
  refreshToken,
  registerUser,
} from "../controllers/user.controller";
import { authenticate } from "../middleware/auth.middleware";
import {
  authLimitter,
  readLimitter,
  writeLimitter,
} from "../middleware/rate-limit.middleware";
import { validate } from "../middleware/validate.middleware";
import { loginSchema, registerSchema } from "../validators/zod.validator";
import express from "express";

const router = express.Router();

// large payload parsing can crash the container so limit payload size.
router.use(express.json({ limit: "10kb" }));

router.post("/register", authLimitter, validate(registerSchema), registerUser);

router.get("/me", readLimitter, authenticate, dashboard);
router.get("/allSessions", readLimitter, getAllSessions);

router.post("/logout", writeLimitter, logoutUser);
router.delete("/killSession/:sessionId", writeLimitter, killSession);

// -token
router.post("/token/logout", logoutToken);
router.post("/logoutAllTokens", killAll);
router.post("/login", validate(loginSchema), loginUserToken);
router.post("/refresh", authLimitter, refreshToken);

export default router;
