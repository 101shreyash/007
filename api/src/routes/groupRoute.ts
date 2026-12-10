import express from "express"
import { createGroup, DeleteGroup, searchGroupName, viewGroups } from "../controllers/groupController.js";
import VerfiyAuth from "../middleware/authMiddleware.js";


const Router = express();


Router.get("/group" , VerfiyAuth , viewGroups)
Router.get("/group/:groupName" , VerfiyAuth , searchGroupName)
Router.post("/group" , VerfiyAuth , createGroup)
Router.delete("/group/:groupId" , VerfiyAuth , DeleteGroup)



export default Router;
