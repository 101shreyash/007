import express from "express"
import { createGroup, DeleteGroup, JoinGroup, searchGroupName, UpdateGroupInfo, viewGroups } from "../controllers/groupController.js";
import VerfiyAuth from "../middleware/authMiddleware.js";


const Router = express();


Router.get("/group" , VerfiyAuth , viewGroups) // view paginated Groups.
Router.post("/group" , VerfiyAuth , createGroup) 

Router.get("/group/:groupName" , VerfiyAuth , searchGroupName)


Router.post("/group/:groupId" , VerfiyAuth , JoinGroup)
Router.patch("/group/:groupId" , VerfiyAuth , UpdateGroupInfo)


Router.delete("/group/:groupId" , VerfiyAuth , DeleteGroup)



export default Router;
