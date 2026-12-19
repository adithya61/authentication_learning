import express from "express";
import userRoutes from "./routes/user.routes";
import { sessionMiddleware } from "./config/session";
import cookieParser from "cookie-parser";

process.loadEnvFile();

const app = express();

app.use(cookieParser());
app.use(express.json());

app.use(sessionMiddleware);

app.use("/api/users/", userRoutes);

const PORT = 3000;

app.listen(PORT, () =>
  console.log(`server started and running on port ${PORT}`),
);
