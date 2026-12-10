import express from "express"
import { DeleteAccount, Login, Logout, Signup } from "../controllers/authController.js";
import VerfiyAuth from "../middleware/authMiddleware.js";

const Router = express.Router();

Router.post("/signup" , Signup)
Router.post("/login" , Login)
Router.delete("/logout" , Logout)
Router.delete("/delete" , VerfiyAuth ,  DeleteAccount)

export default Router;
