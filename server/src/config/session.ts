import session from "express-session";
import pg from "connect-pg-simple";
import type { Request } from "express";
import { loadEnvFile } from "node:process";

loadEnvFile();

export const store = new (pg(session))({
  conString: process.env.DATABASE_URL,
  createTableIfMissing: false,
  pruneSessionInterval: false,
});

export const sessionMiddleware = session({
  store,
  secret: "mydiscretesecret",
  saveUninitialized: false,
  resave: false,
  cookie: {
    httpOnly: true,
    secure: false,
    sameSite: "lax",
    maxAge: 60 * 1000, // 5 seconds for test 1 day afterwards.
  },
});

const prune = () =>
  store.pruneSessions((err) => {
    if (err) console.error("session prune failed:", err);
  });

prune(); // once at startup
setInterval(prune, 15 * 60 * 1000).unref(); // then every 15 minutes

export const reGenerateSession = (req: Request) => {
  return new Promise<void>((resolve, reject) => {
    req.session.regenerate((err) => (err ? reject(err) : resolve()));
  });
};

export const saveSession = (req: Request) => {
  return new Promise<void>((resolve, reject) => {
    req.session.save((err) => (err ? reject(err) : resolve()));
  });
};
