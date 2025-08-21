import connectDB from "@/lib/db";
import User from "@/models/User";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { NextResponse } from "next/server";

connectDB()

export async function POST(request) {
    try {

        const data = await request.json();
        const {email , password} = data;

        const user = await User.findOne({email})

        if(!user){
            return NextResponse.json({message:"User not exist , please sign up"});
        }

        const isValidPass = await bcrypt.compare(password , user.password)

        if(!isValidPass){
            return NextResponse.json({message:"Invalid Password" , success:false});
        }

        // create token data
        const tokenData = {
            id:user._id,
            username:user.username,
            email:user.email
        }

        const token = jwt.sign(tokenData , process.env.TOKEN_SECRET , {expiresIn:"1d"})

        const response =  NextResponse.json({ success: true, message: "Login successful" , token:token});

        response.cookies.set("token" , token , {httpOnly: true})

        return response
    }
    catch(error){
        return NextResponse.json({success:false , message : "Error while login" , error})
    }
}