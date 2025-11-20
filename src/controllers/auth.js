import User from "../models/userModel.js";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { Schema } from "mongoose";

export async function registerUser(req, res) {
    const { username, password } = req.body;

    if (!username || !password)
        return res.status(400).json({ message: "invalid request" });

    try {
        const user = await User.create(req.body);
        return res.status(200).json({
            message: "created",
            user,
        });
    } catch (err) {
        if (err.name === "ValidationError") {
            return res.status(400).json({ error: "Validation failed", details: err });
        }
        if (err.code === 11000) {
            return res.status(400).json({ error: "Duplicate key", field: err.keyValue });
        }
        return res.status(500).json({ error: "Server error" });
    }
}
 


export async function login(req, res) {

    req.body.password = (req.body.password).toString();//can be avoided when input is validated
    const { username, password } = req.body;


    const user = await User.findOne({ username });
    if (!user) return res.status(400).json({ message: "invalid input" });

    const passwordMatched = await bcrypt.compare(password, user.password);
    if (!passwordMatched) return res.status(400).json({ message: "invalid input" });

    const refreshToken = jwt.sign(
        { username: user.username, _id: user._id },
        process.env.refreshTokenSecret,
        { expiresIn: "7d" }
    );

    const accessToken = jwt.sign(
        { username: user.username, _id: user._id },
        process.env.accessTokenSecret,
        { expiresIn: "10m" }
    );

    res.cookie("refreshToken", refreshToken, {
        httpOnly: true,
        secure: false,
        sameSite: "strict",
        maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.cookie("accessToken", accessToken, {
        httpOnly: true,
        secure: false,
        sameSite: "strict",
        maxAge: 10 * 60 * 1000,
    });

    return res.status(200).json({
        message: "login successful",
        username: user.username,
        _id: user._id,
    });
}



export async function refreshToken(req, res) {

    const oldRefreshToken = req.cookies.refreshToken;

    try {
        const payload = jwt.verify(oldRefreshToken, process.env.refreshTokenSecret);
        const id = payload._id;
        const user = await User.findById(id);
        if (!user) return res.status(404).json({ message: "user not found " });

        const refreshToken = jwt.sign(
            { username: user.username, _id: user._id },
            process.env.refreshTokenSecret,
            { expiresIn: "7d" }
        );

        const accessToken = jwt.sign(
            { username: user.username, _id: user._id },
            process.env.accessTokenSecret,
            { expiresIn: "10m" }
        );

        res.cookie("refreshToken", refreshToken, {
            httpOnly: true,
            secure: false,
            sameSite: "strict",
            maxAge: 7 * 24 * 60 * 60 * 1000,
        });

        res.cookie("accessToken", accessToken, {
            httpOnly: true,
            secure: false,
            sameSite: "strict",
            maxAge: 10 * 60 * 1000,
        });

        res.end()

    } catch (err) {
        return res.status(401).json({
            message: "please login again",
            error: err
        })
    }


}


export async function logout(req, res) {

    const refreshToken = req.cookies.refreshToken;

    res.clearCookie("refreshToken",
        {

            httpOnly: true,
            secure: false,
            sameSite: "strict",
            maxAge: 7 * 24 * 60 * 60 * 1000,

        }

    )

    res.clearCookie("accessToken",
        {
            httpOnly: true,
            secure: false,
            sameSite: "strict",
            maxAge: 10 * 60 * 1000,
        }
    )



    if (!refreshToken) return res.status(200).end();
    //




    res.status(200).end();




    //if there is refresh token we need to implement inc in mongodb to consider any old version of the refreshtokens

}