import express from "express"
import { createGroup, viewGroups } from "../controllers/groupController.js";
import VerfiyAuth from "../middleware/authMiddleware.js";


const Router = express();


Router.get("/group" , VerfiyAuth , viewGroups)
Router.post("/group" , VerfiyAuth , createGroup)



export default Router;
