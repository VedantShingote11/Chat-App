import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import { getData } from "@/helper/userData";
import Chat from "@/models/Chat";
import mongoose from "mongoose";

connectDB()

export async function GET(request) {
    try {
        
        const token = getData(request)
        const myId = token?.id;
        const myIdObj = new mongoose.Types.ObjectId(myId);

        const filteredChats = await Chat.find({
            $or: [
                { groupAdmin: myIdObj },
                { users: myIdObj }
            ]
        })
        .populate('users', 'username')
        .populate('groupAdmin', 'username');

        console.log(filteredChats)

        return NextResponse.json({ success: true, chats: filteredChats });
    }
    catch (error) {
        console.log("error occurred ", error)
        return NextResponse.json({ success: false, error })
    }
}

export async function POST(request) {
    try {

        const { chatName, isGroupChat, users } = await request.json();

        const token = getData(request);
        const myId = token?.id;
        const myIdObj = new mongoose.Types.ObjectId(myId);

        const usersWithCurrentUser = [...users, myIdObj];

        const newChat = await Chat.create({
            chatName,
            isGroupChat,
            users: usersWithCurrentUser,
            groupAdmin: myIdObj
        });

        return NextResponse.json({ success: true, newGroup: newChat })

    } catch (error) {
        console.log("error occurred ", error)
        return NextResponse.json({ success: false, error })
    }
}
