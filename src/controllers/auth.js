import User from "../models/userModel.js";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";


export async function registerUser(req, res) {
    const { username, password } = req.body;

    if (!username || !password)
        return res.status(400).json({ message: "invalid request" });

    try {
        const user = await User.create({ username: username, password: password });
        return res.status(200).json({
            message: "created",
            user: { username: user.username, id: user._id }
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
        { _id: user._id, },
        process.env.refreshTokenSecret,
        { expiresIn: "7d" }
    );

    const accessToken = jwt.sign(
        { _id: user._id },
        process.env.accessTokenSecret,
        { expiresIn: "10m" }
    );

    user.refreshToken = await bcrypt.hash(refreshToken, 12);
    await user.save();

    res.cookie("refreshToken", refreshToken, {
        httpOnly: true,
        secure: false,
        sameSite: "lax",
        maxAge: 7 * 24 * 60 * 60 * 1000,
    });


    return res.status(200).json({
        message: "login successful",
        user: {
            username: user.username,
            _id: user._id,
        },
        accessToken,
        refreshToken,
    });
}



export async function refreshToken(req, res) {

    const oldRefreshToken = req.cookies.refreshToken;

    try {
        const payload = jwt.verify(oldRefreshToken, process.env.refreshTokenSecret);
        const _id = payload._id;

        const user = await User.findById(_id);
        if (!user) return res.status(404).json({ message: "user not found " });

        const isMatched = await bcrypt.compare(oldRefreshToken, user.refreshToken);
        if (!isMatched) return res.status(401).json({ message: "invalid refresh token" });

        const refreshToken = jwt.sign(
            {
                _id: user._id,
                // tokenVersion: user.tokenVersion
            },
            process.env.refreshTokenSecret,
            { expiresIn: "7d" }
        );

        const accessToken = jwt.sign(
            { _id: user._id },
            process.env.accessTokenSecret,
            { expiresIn: "10m" }
        );

        user.refreshToken = await bcrypt.hash(refreshToken, 12);
        await user.save();

        res.cookie("refreshToken", refreshToken, {
            httpOnly: true,
            secure: false,
            sameSite: "lax",
            maxAge: 7 * 24 * 60 * 60 * 1000,
        });

        res.status(200).json(
            { accessToken }
        )

    } catch (err) {
        return res.status(401).json({
            message: "please login again",
            error: err
        })
    }


}




export async function logout(req, res) {
    const token = req.cookies.refreshToken;
    if (token) {
        try {
            const payload = jwt.verify(token, process.env.refreshTokenSecret);


            const user = await User.findById(payload._id);
            if (user) {
                user.refreshToken = " ";
                await user.save();
            }

        } catch (err) {
            // token invalid, do nothing
        }
    }

    res.clearCookie("refreshToken");
    res.status(200).json({ message: "logged out" });
}



//need to implement rate limiting
//allowing users to login in multiple devices and logging out from one device shouldn't log them out from other devices
