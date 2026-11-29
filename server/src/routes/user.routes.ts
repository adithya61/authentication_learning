import {
  dashboard,
  getAllSessions,
  killSession,
  loginUser,
  logoutUser,
  registerUser,
} from "../controllers/user.controller";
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
router.post("/login", authLimitter, validate(loginSchema), loginUser);

router.get("/me", readLimitter, dashboard);
router.get("/allSessions", readLimitter, getAllSessions);

router.post("/logout", writeLimitter, logoutUser);
router.delete("/killSession/:sessionId", writeLimitter, killSession);

export default router;
