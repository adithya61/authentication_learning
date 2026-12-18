import express from "express";
import userRoutes from "./routes/user.routes";
import { sessionMiddleware } from "./config/session";
import cookieParser from "cookie-parser";

process.loadEnvFile();

const app = express();

app.use(cookieParser());
app.use(express.json());
let reqCount = 0;
app.use((req, res, next) => {
  const n = ++reqCount;
  console.log(
    `[#${n}] ${req.method} ${req.originalUrl} ua=${req.get("user-agent")}`,
  );
  res.on("finish", () => console.log(`[#${n}] -> ${res.statusCode}`));
  next();
});
app.use(sessionMiddleware);

app.use("/api/users/", userRoutes);

const PORT = 3000;

app.listen(PORT, () =>
  console.log(`server started and running on port ${PORT}`),
);
