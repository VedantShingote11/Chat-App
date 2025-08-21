import { NextResponse } from "next/server";
import connectDB from "@/lib/db";
import { getData } from "@/helper/userData";
import Message from "@/models/Message";

connectDB()

export async function GET(request) {
    try {
        const chatId = request.nextUrl.searchParams.get("chatId");

        if (!chatId) {
            return NextResponse.json(
                { success: false, message: "Chat ID is required" },
                { status: 400 }
            );
        }

        const messages = await Message.find({ chat: chatId })
            .sort({ createdAt: 1 })
            .populate('sender', 'username')
            .populate('receivers', 'username');

        return NextResponse.json({
            success: true,
            messages: messages.map(msg => ({
                ...msg.toObject(),
                sender: msg.sender.username,
                senderId: msg.sender._id,
                receivers: msg.receivers.map(r => r.username)
            }))
        });
    }
    catch (error) {
        console.error("Error fetching messages:", error);
        return NextResponse.json({
            success: false,
            message: "Internal server error",
            error: error.message
        }, { status: 500 });
    }
}

export async function POST(request) {
    try {
        const {senderId , content, chatId, receivers } = await request.json();

        if (!content || !chatId || !senderId) {
            return NextResponse.json(
                { success: false, message: "Missing required fields" },
                { status: 400 }
            );
        }

        const newMessage = await Message.create({
            sender: senderId,
            chat: chatId,
            content: content,
            receivers: receivers
        })

        return NextResponse.json({
            success: true,
            message: newMessage
        });
    }
    catch (error) {
        console.error("Message creation error:", error);
        return NextResponse.json(
            { success: false, message: "Internal server error" },
            { status: 500 }
        );
    }
}