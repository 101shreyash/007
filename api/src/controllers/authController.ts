import { Request, Response } from "express";
import validator from "validator";
import pool from "../db.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken"
import "dotenv/config"

async function Signup(req: Request, res: Response) {

  const email: string = req.body?.email;
  const password: string = req.body?.password;
  const role: string = req.body?.role?.trim().toLocaleLowerCase();
  const fullname: string = req.body?.fullname?.trim().toLocaleLowerCase();

  if (!email || email === undefined) {
    return res.status(400).json({
      success: false,
      message: "Email is required.",
    });
  }

  if (typeof email !== "string" || validator.isEmail(email) === false) {
    return res.status(400).json({
      success: false,
      message: "Enter valid Email Type.",
    });
  }

  if (!password || password === undefined) {
    return res.status(400).json({
      success: false,
      message: "Password is required.",
    });
  }

  if (typeof password !== "string" || validator.isStrongPassword(password) === false) {

    return res.status(400).json({
      success: false,
      message:
        "Password must be at least 8 characters long and contain at least one lowercase letter, one uppercase letter, one number, and one special character.",
    });
  }

  if (!fullname || fullname === undefined) {
    return res.status(400).json({
      success: false,
      message: "Fullname is required.",
    });
  }

  if (fullname.length < 3) {
    return res.status(400).json({
      success: false,
      message: "Fullname too short!",
    });
  }

  if (fullname.length > 150) {
    return res.status(400).json({
      success: false,
      message: "Fullname too long!",
    });
  }

  if (/^[a-zA-Z ]+$/.test(fullname) === false) {
    return res.status(400).json({
      success: false,
      message: "Fullname can not contain any special characters and numbers.",
    });
  }

  if (!role || role === undefined) {
    return res.status(400).json({
      success: false,
      message: "Role is required.",
    });
  }

  if (role !== "creator" && role !== "observer") {
    return res.status(400).json({
      success: false,
      message: "Role must be either 'creator' or 'observer' . ",
    });
  }


  const hashedPassword = await bcrypt.hash(password , 13)

  try {

   await pool.query("INSERT INTO users (email , full_name , hash_password , role) VALUES ($1,$2,$3,$4)" , [email , fullname , hashedPassword , role])

   return res.status(201).json({
    success : true,
    message : "Signup Successfull."
   })


  } catch (error : any) {

    console.log(error);

    if (error.code === '23505') {
      return res.status(409).json({
        success : false,
        message : "An account with this email address already exists."
      })

    }

    return res.status(500).json({
      success : false,
      message : "Server Error"
    })
  }

}


async function Login(req : Request , res : Response) {

  const email : string = req.body?.email
  const password : string = req.body?.password

  if (!email || email === undefined) {
   return res.status(400).json({
      success : false,
      message : "Email is required."
    })
  }

  if (!password || password === undefined) {
    return res.status(400).json({
      success : false,
      message : "Password is required."
    })
  }

  const result = await pool.query("SELECT * FROM users WHERE email = $1" , [email])

  if (result.rowCount === 0) {

   return res.status(401).json({
      success : false,
      message : "Email or Password didn't matched enter valid credentials."
    })
  }

  const userinfo = result.rows[0];

  try {

    const matched = await bcrypt.compare(password , userinfo.hash_password)

    if (!matched) {
     return res.status(401).json({
        success : false,
        message : "Invalid Credentials Email Or Password didn't matched."
      })
    }

    const seckey : any  = process.env.JWTSECKEY

   const token = jwt.sign({ userid : userinfo.user_id , email : userinfo.email , fullname : userinfo.full_name , role : userinfo.role}  , seckey , {expiresIn : "2h"})


    res.cookie('jwt' , token)
    return res.status(200).json({
      success : true,
      message : "Logged In Sucessfull"
    })

  }

  catch (error : any) {
   return res.status(500).json({
      success : false,
      message : "Server Error"
    })
  }


}

async function DeleteAccount(req : Request , res : Response) {

  const userid = req.user?.userid

  try {

   await pool.query("DELETE FROM users WHERE user_id = $1" , [userid])
   return res.status(200).json({
     success : true,
      message : "Account Deleted Successfully."
    })

  }

  catch (error : any) {

  console.log(error.message);
    res.json({
      success : false,
      message : "Server Error"
    })
  }

}



function Logout(req : Request , res : Response) {

  res.clearCookie("jwt")
  return res.status(200).json({
    success : true,
    message : "Logged Out Sucessfully."
  })

}


export {Signup , Login , Logout , DeleteAccount };




