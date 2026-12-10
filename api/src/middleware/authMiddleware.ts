
import { NextFunction, Request , Response } from "express";
import jwt from "jsonwebtoken"


function VerfiyAuth(req : Request, res : Response , next : NextFunction) {

  const token = req.cookies?.jwt

  const SECKEY : any = process.env.JWTSECKEY


  if (!token) {
   return res.status(401).json({
     success : false,
      message : "Session Expired Please Login Again."
    })
  }


  jwt.verify(token , SECKEY , (error : any , decoded : any) => {

    if (error) {

     return res.status(401).json({
        success : false,
        message : "Could not verify the token please login again."
      })
    }


    req.user = decoded;
    return next();

  })


}


export default VerfiyAuth;
