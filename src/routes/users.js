import {Router} from "express";
import {protect} from "../middleware/auth.js";

const router = Router();

router.get("/api/user", protect, (req, res) =>{
    const user = req.user;
    res.status(200).json({message : "hai "+user.username});  
});

export default router;