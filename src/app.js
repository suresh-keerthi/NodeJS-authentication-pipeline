import express from  "express";
import "./config/db.js";
import authRouter from "./routes/auth.js";
import userRouter from "./routes/users.js";
import cookieParser from "cookie-parser";

const app = express();
app.use(express.json());
app.use(cookieParser());
app.use("/", authRouter);
app.use("/", userRouter);

app.get("/", (req, res) => {
    res.status(200).json({message : "welcome to the page"});
})

export default app;