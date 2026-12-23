import express from "express";
import {
  createPost,
  dashboard,
  deletePost,
  getAllSessions,
  getPosts,
  getUsers,
  killAll,
  killSession,
  loginUserToken,
  logoutToken,
  logoutUser,
  refreshToken,
  registerUser,
  updateRole,
} from "../controllers/user.controller";
import {
  authenticate,
  authorize,
  authorizeOwnerOr,
} from "../middleware/auth.middleware";
import {
  authLimitter,
  readLimitter,
  writeLimitter,
} from "../middleware/rate-limit.middleware";
import { validate } from "../middleware/validate.middleware";
import { loginSchema, registerSchema } from "../validators/zod.validator";
import { postOwner } from "../utils/postOwner.utils";

const userRouter = express.Router();

// large payload parsing can crash the container so limit payload size.
userRouter.use(express.json({ limit: "10kb" }));

userRouter.post(
  "/register",
  authLimitter,
  validate(registerSchema),
  registerUser,
);

userRouter.get("/me", readLimitter, authenticate, dashboard);
userRouter.get("/allSessions", readLimitter, getAllSessions);

userRouter.post("/logout", writeLimitter, logoutUser);
userRouter.delete("/killSession/:sessionId", writeLimitter, killSession);

// -token
userRouter.post("/token/logout", authLimitter, logoutToken);
userRouter.post("/logoutAllTokens", authLimitter, killAll);
userRouter.post("/login", authLimitter, validate(loginSchema), loginUserToken);
userRouter.post("/refresh", authLimitter, refreshToken);

// -role based access control
userRouter.get("/posts", getPosts);
userRouter.post(
  "/createPost",
  authenticate,
  authLimitter,
  authorize("USER", "MODERATOR", "ADMIN"),
  createPost,
);

userRouter.delete(
  "/posts/:id",
  authenticate,
  authLimitter,
  authorize("ADMIN", "MODERATOR"),
  deletePost,
);

userRouter.get(
  "/admin/users",
  authenticate,
  authLimitter,
  authorize("ADMIN"),
  getUsers,
);

// send {role: any role from role enum}
userRouter.patch(
  "/admin/users/:id/role",
  authenticate,
  authLimitter,
  authorizeOwnerOr(postOwner, "ADMIN"),
  updateRole,
);

export default userRouter;
