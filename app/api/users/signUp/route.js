import connectDB from "@/lib/db";
import User from "@/models/User";
import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";

connectDB()

export async function POST(request) {
    try {
        const data = await request.json();
        const {username , email , password} = data;

        const user = await User.findOne({ email })

        if (user) {
            return NextResponse.json({ message: "User already exist please login" })
        }

        const hashedPass = await bcrypt.hash(password , 10);

        const newUser = await User.create({
            username,
            email,
            password:hashedPass
        });

        return NextResponse.json({success : true , message:"New user saved successfully" ,user:newUser})
    }
    catch (error) {
        return NextResponse.json({ message: "Error while sign up", error })
    }
}