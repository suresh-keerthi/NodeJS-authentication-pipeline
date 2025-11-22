import {Router} from "express";
import * as authController from "../controllers/auth.js";

const router = new Router();

router.post("/api/auth/register", authController.registerUser);

router.post("/api/auth/login" , authController.login);

router.post("/api/auth/refreshToken", authController.refreshToken);

router.post("/api/auth/logout", authController.logout);


export default router;