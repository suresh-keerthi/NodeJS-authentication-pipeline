import jwt from "jsonwebtoken";
import User from "../models/userModel.js";
export async function protect(req, res, next) {

    //we verify if the access token is valid then attach the user to request from the database

    let token;

    const authHeader = req.headers.authorization || req.headers.Authorization;

    if (!authHeader?.startsWith("Bearer ")) {
        return res.status(401).json({ message: "unauthorized no token provided" });

    }

    token = authHeader.split(" ")[1];
    if (!token) {
        return res.status(401).json({ message: "unauthorized , invalid token format" });
    }
    try {
        const payload = jwt.verify(token, process.env.accessTokenSecret);
        const _id = payload._id;
        const user = await User.findById(_id,).select("-password");
        if (!user) return res.status(401).json({ message: "user not found " });
        req.user = user;
        next();
    } catch (err) {
        if (err.name === "JsonWebTokenError") {
            return res.status(401).json({ message: "Invalid token" });
        }
        if (err.name === "TokenExpiredError") {
            return res.status(401).json({ message: "Token expired" });
        }

        // For any other error
        console.error("Protect middleware error:", err);
        return res.status(401).json({ message: "Not authorized" });
    }

}