import express, { json } from "express";
import jwt, { decode } from "jsonwebtoken";
import { User } from "./db.js";
import cookieParser from "cookie-parser";
import bcrypt from "bcryptjs";

const SECRET = "my secret 123"

function auth(req, res, next) {

    if (!req.cookies.token) {
        return res.status(404).json({ message: "please login again" });
    }

    const token = req.cookies.token;

    try {
        const decoded = jwt.verify(token, SECRET);
        req.user = decoded;
        next();
    } catch (error) {
        res.status(404).json(error);
    }
}

const app = express();
app.use(express.json());
app.use(cookieParser());

app.post("/api/signup", async (req, res) => {
    console.log(req.body)
    const { username, password } = req.body;
    //require body validation

    //add user to db if new
    try {

        const hashedPassword = await bcrypt.hash(password, 12)
        const user = await User.create({ username, hashedPassword });
        res.status(201).send(user);

    } catch (error) {
        res.status(404).send(error);
    }
})


app.post("/api/login", async (req, res) => {

    const { username, password } = req.body;
    //require body validation

    //authenticate user and send jwt token
    try {
        const user = await User.findOne({ username: username });
        const isValid = await bcrypt.compare(password, user.hashedPassword)
        if (isValid) {

            const token = jwt.sign({ username: username, _id: user._id }, SECRET, { expiresIn: "10m" });
            res.cookie(
                "token", token,
                {
                    httpOnly: true,
                    secure: false,
                    sameSite: true,
                }

            )

            res.status(200).json({ username: user.username });
        } else {
            throw Error();
        }
    }
    catch (error) {
        res.status(404).send("user not found");
    }
})


app.get("/api/home", auth, (req, res) => {

    res.status(200).send(req.user)

})



app.listen(3000, () => {
    console.log("listening at 3000