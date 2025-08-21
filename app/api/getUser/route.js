import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import { getData } from "@/helper/userData";
import User from "@/models/User";

connectDB()

export async function GET(request) {
    
    try{
        const token =  getData(request);
        const id = token.id;

        const user = await User.findOne({_id : id});

        if(!user){
            return NextResponse.json({success : false})
        }
        return NextResponse.json({success : true , user : user})
    }
    catch(error){
        return NextResponse.json({success : false})
    }

}