import express from "express"
import { DeleteAccount, Login, Signup } from "../controllers/authController.js";
import VerfiyAuth from "../middleware/authMiddleware.js";

const Router = express.Router();

Router.post("/signup" , Signup)
Router.post("/login" , Login)
Router.delete("/delete" , VerfiyAuth ,  DeleteAccount)

export default Router;
