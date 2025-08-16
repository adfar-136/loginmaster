const express = require("express");
const mongoose = require("mongoose");
const jwt = require("jsonwebtoken");
const cookieParser = require("cookie-parser")
const userModel = require("./models/user")
mongoose.connect("mongodb://localhost:27017/loginmaster").then(()=>{
    console.log("connected to mongodb")
})
const app = express()
app.use(express.json())
app.use(cookieParser())
app.get("/students",function(req,res){
  res.send("Welcome to Adfar's sir class")
})
app.post("/signup",async function(req,res){
    const {username,email,password} = req.body;
    const user =await userModel.findOne({email});
    if(user){
        return res.json({error:"USer email already eists"})
    }
    const newUser = new userModel({username,email,password});
    await newUser.save();
    return res.json({message:"user created succesfully"})
})
app.post("/login",async(req,res)=>{
    const {email,password} = req.body;
    const user = await userModel.findOne({email});
    if(!user){
        return res.json({message:"User does not exist"})
    }
    if(user.password === password){
        const token = jwt.sign({email:user.email},"secret",{expiresIn:"4h"})
        res.cookie("token",token)
        return res.json({message:"user logged in successfully",token})
    } else {
        return res.json({message:"invalid password"})

    }
})
const authentication = async (req,res,next)=>{
  try {
    const token = req.cookies.token
    console.log(token)
      const payload =  jwt.verify(token,"secret");
    req.user = payload;
    next()
  } catch (error) {
    console.log(error)
  }
}
app.get("/profile",authentication,async function(req,res){
    const user = await  userModel.findOne({email:req.user.email});

  res.send(user)
})
app.listen(8000,()=>{
    console.log("Server is running on 8000 port")
})