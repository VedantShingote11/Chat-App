import User from "@/models/User";
import { NextResponse } from "next/server";
import { getData } from "@/helper/userData";
import connectDB from "@/lib/db";

connectDB();

export async function GET(request) {
    try {
        const token = getData(request);
        // id of logged in user
        const id = token.id;

        const filteredUsers = await User.find({ _id: { $ne: id } }).select('-password')

        if (!filteredUsers) {
            return NextResponse.json({ success: false, message: "No friend exist" })
        }

        return NextResponse.json({ success: true, users: filteredUsers });
    }
    catch (error) {
        console.log("error occurred ", error)
        return NextResponse.json({ success: false, error })
    }
}
