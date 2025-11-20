import express from  "express";
import "./config/db.js";
import authRouter from "./routes/auth.js";
import cookieParser from "cookie-parser";

const app = express();
app.use(express.json());
app.use(cookieParser());
app.use("/", authRouter);

export default app;