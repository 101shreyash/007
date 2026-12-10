import { Request , Response } from "express";
import bcrypt from "bcrypt"
import validator from "validator"
import pool from "../db.js";

async function createGroup(req : Request , res : Response) {

const userRole  = req.user?.role
const userid = req.user?.userid

const groupName : string = req.body?.groupname?.toLocaleLowerCase()?.trim();
const groupDescription : string = req.body?.description?.toLocaleLowerCase()?.trim();
const groupPasskey : string = req.body?.passkey

if (userRole !== 'creator') {

 return res.status(403).json({
    sucess : false,
    message : "Permission denied you as a observer cannot perform this action."
  })
}

if (!groupName || groupName === undefined) {

 return res.status(400).json({
    sucess : false,
    message : "Group name is required."
  })
}


if (/^[a-zA-Z0-9]+$/.test(groupName) === false) {
  return res.status(400).json({
    success : false,
    message : "Group name cannot contain special characters and spaces."
  })
}

if (groupName.length > 30) {

  return res.status(400).json({
    success : false,
    message : "Group name cannot contain more than 30 characters."
  })

}

if (!groupPasskey || groupPasskey === undefined) {

   return res.status(400).json({
    success : false,
    message : "Group Passkey is required."
  })
}

if (typeof groupPasskey !== 'string' ||validator.isStrongPassword(groupPasskey) === false) {

  return res.status(400).json({
     success : false,
     message : "Passkey must be at least 8 characters long and contain at least one lowercase letter, one uppercase letter, one number, and one special character.",
  })
}

if (!groupDescription || groupDescription === undefined) {
  return res.status(400).json({
    success : false,
    message : "Group Description is required."
  })
}

if (/^[a-zA-Z0-9 ]+$/.test(groupDescription) === false) {
  return res.status(400).json({
    success : false,
    message : "Group description should not contain any special symbols."
  })
}

if (groupDescription.length < 20) {

  return res.status(200).json({
    success : false,
    message : "Group Description too short."
  })

}

if (groupDescription.length > 250) {
  return res.status(400).json({
    success : false,
    message : "Description too Long !"
  })
}



const hashedGroupPasskey = await bcrypt.hash(groupPasskey , 13)

try {

 await pool.query("INSERT INTO groups (user_id , group_name , hashed_group_passkey , group_description) VALUES ($1,$2,$3,$4)" , [userid , groupName , hashedGroupPasskey , groupDescription])

 return res.status(201).json({
  success : true,
  message : `Group Created Successfully With the Name ${groupName}.`
 })

}

catch (error : any) {

 if (error.code === "23505") {

  return res.status(409).json({
    success : false,
    message : "Group name alredy exits try something unique."
  })

 }

  console.log(error);
 return res.status(500).json({
  success : false,
    message : "Server Error"
  })

}
}


async function viewGroups(req : Request , res : Response) {

  // will display all the groups in paginated format.


}


async function DeleteGroup(req : Request , res : Response) {

  const userid = req.user?.userid
  const role = req.user?.role
  const group_id = Number(req.params.groupId)
  const passkey = req.body.passkey

  if (role !== 'creator') {

   return res.status(403).json({
      success : false,
      message : "You as a applicant cannot perform this action."
    })

  }

  if (Number.isInteger(group_id) === false || group_id<0 ) {
   return res.status(400).json({
      success : false,
      message : "Invalid GroupId."
    })
  }

  if (!passkey || passkey === undefined) {

    return res.status(400).json({
      success : false,
      message : "Group Passkey is required to Perform this action."
    })
  }

  if (validator.isStrongPassword(passkey) === false) {
    return res.status(400).json({
     success : false,
     message : "Passkey must be at least 8 characters long and contain at least one lowercase letter, one uppercase letter, one number, and one special character.",
  })

  }



  const result = await pool.query("DELETE FROM groups WHERE user_id = $1 AND group_id = $2" , [userid , group_id])

  if (result.rowCount === 0) {
    return res.status(404).json({
      success : false,
      message : "Group doesnot exist Deletation Failed."
    })
  }

 return res.status(200).json({
    success : true,
    message : "Group Deleted Successfully."
  })

}


async function searchGroupName(req : Request , res : Response) {

  const groupname = String(req.params.groupName)
  console.log(groupname);

  if (!groupname) {

  return res.status(400).json({
      success : false,
      message : "Group name is required."
    })
  }

   if (/^[a-zA-Z0-9]+$/.test(groupname) === false) {
   return res.status(200).json({
      success : false,
      message : "Enter Valid Group Name."
    })
  }


  const result = await pool.query("SELECT group_id , group_name , group_description , created_date FROM groups WHERE group_name = $1" , [groupname])

  if (result.rowCount === 0) {
   return res.status(404).json({
     success : false,
    message : `No Any Group Found with Given Name.`
    })

  }

  return res.status(200).json({
    success : true,
    message : result.rows
  })


}



export {createGroup , viewGroups , DeleteGroup , searchGroupName};
