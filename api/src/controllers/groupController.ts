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

if (groupName.length <3) {

return res.status(400).json({
    success : false,
    message : "Group name too short."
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

  try {

    console.log(req.query?.page);
    console.log(req.query?.limit);
    // WE WILL PAGINATE THE DATA !!

  const result =  await pool.query("SELECT group_id , group_name , group_description , created_date FROM groups;")
  if (result.rowCount === 0) {

   return res.status(404).json({
      success : false,
      message : "No Groups Created So Far."
    })
  }


  return res.status(200).json({
    success : true,
    message : result.rows
  })


  }

  catch (error : any) {

   return res.status(500).json({
    success : false,
      message : "Server Error"
    })

  }


}


async function DeleteGroup(req : Request , res : Response) {

  const userid = req.user?.userid
  const role = req.user?.role
  const group_id = Number(req.params?.groupId)
  const passkey = req.body?.passkey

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

  try {

  const result = await pool.query("SELECT hashed_group_passkey from groups WHERE group_id =$1" , [group_id])

  if (result.rowCount === 0) {
    return res.json({
      success : false,
      message : "No Group Found With Given Group Id."
    })
  }

  const hashedPasskey = result.rows[0].hashed_group_passkey

  const matched = await bcrypt.compare(passkey , hashedPasskey)

  if (!matched) {
    return res.status(200).json({
      success : false,
      message : "Passkey Didn't matched Group Deletation failed."
    })
  }

  await pool.query("DELETE FROM groups WHERE group_id = $1;" , [group_id])
  return res.status(200).json({
    success : false,
    message : "Group Deleted Sucessfully."
  })

  }

  catch (error : any) {
    console.log(error.message);
   return res.status(200).json({
      success : false,
      message : "Server Error"
    })

  }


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


async function JoinGroup(req : Request , res : Response) {

const role = req.user?.role
const userid = req.user?.userid
const groupId = Number(req.params.groupId)

if (Number.isInteger(groupId) === false || groupId <1) {



return res.status(400).json({
    success : false,
    message : "Enter valid groupId."
  })
}

if (role !== 'observer') {
  return res.status(403).json({
    success : false,
    message : 'you as a creator cannot perform this action.'
  })
}

try {

 const result = await pool.query('SELECT group_id FROM groups WHERE group_id = $1' , [groupId])

 if (result.rowCount === 0) {
  return res.status(404).json({
    success : false,
    message : "No such group exists that matches with given id."
  })
 }

 await pool.query("INSERT INTO members (userid,group_id) VALUES ($1,$2)" , [userid , groupId])

 return res.status(200).json({
  success : true,
  message : "Group Joined Successfully."
 })

}

catch (error : any) {

  console.log(error);
  return res.json({
    success : false,
    message : "Server Error"
  })
}
}

async function UpdateGroupInfo(req : Request , res : Response) {

  const userID = req.user?.userid
  const groupID = Number(req.params.groupId)
  const groupName : string | undefined = req.body?.groupname?.toLocaleLowerCase()?.trim();
  const passKey : string | undefined = req.body?.passkey
  const description : string | undefined = req.body?.description?.toLocaleLowerCase()?.trim();
  const role = req.user?.role

  let hashedGroupPasskey = null;

  if (role !== "creator") {
   return res.status(403).json({
      success : false,
      message : "You as a observer cannot perform this action."
    })
  }

  if (groupName === undefined && passKey === undefined && description === undefined) {

    return res.status(400).json({
      success : true,
      message : "Provide atleast one field to update."
    })

  }

if (Number.isInteger(groupID) === false || groupID < 1) {
  return res.status(400).json({
    success : false,
    message : "Enter valid GroupID."
  })
}

if (groupName !== undefined && typeof groupName === "string" && groupName.length < 3) {

  return res.status(400).json({
    success : false,
    message : "Group Name too short!"
  })
}

if (groupName !== undefined && typeof groupName === "string" && groupName.length > 30) {

  return res.status(400).json({
    success : false,
    message : "Group name too long!"
  })

}

if (groupName !== undefined && typeof groupName === "string" && /^[a-zA-Z0-9]+$/.test(groupName) === false) {
  return res.status(400).json({
    success : false,
    message : "Group name cannot contain special characters and spaces."
  })
}

if (passKey !== undefined &&  typeof passKey === "string" && validator.isStrongPassword(passKey) === false) {

  return res.status(400).json({
    success : false,
    message : "Passkey must be at least 8 characters long and contain at least one lowercase letter, one uppercase letter, one number, and one special character."
  })
}


if (description !== undefined && typeof description === "string" && /^[a-zA-Z0-9 ]+$/.test(description) === false) {
  return res.status(400).json({
    success : false,
    message : "Group description should not contain any special symbols."
  })
}

if (description !== undefined && typeof description === "string" && description.length < 20) {
  return res.status(400).json({
    success : false,
    message : "Description too short!"
  })
}

if (description !== undefined && typeof description === "string" && description.length > 250) {
  return res.status(400).json({
    success : false,
    message : "Description too long!"
  })
}

try {

const result = await pool.query("SELECT group_id FROM groups WHERE group_id = $1 AND user_id = $2" , [groupID , userID])

if (result.rowCount === 0) {
  return res.status(404).json({
    success : false,
    message : "No groups matched with given ID."
  })
}

if (passKey !== undefined && passKey?.length >=8) {

   hashedGroupPasskey = await bcrypt.hash(passKey , 13)

}


await pool.query("UPDATE groups SET group_name = COALESCE($1 , group_name) , hashed_group_passkey = COALESCE($2 , hashed_group_passkey) , group_description = COALESCE($3 , group_description) WHERE group_id = $4 AND user_id = $5" , [groupName , hashedGroupPasskey , description , groupID , userID])

return res.status(200).json({
  success : true,
  message : "Group Information Updated."
})


}

catch (error : any) {
  console.log(error);
 return res.status(400).json({
    success : false,
    message : "Server Error"
  })


}

}





export {createGroup , viewGroups , DeleteGroup , searchGroupName , JoinGroup , UpdateGroupInfo };
