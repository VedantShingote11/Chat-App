import { NextResponse } from "next/server";
import jwt from "jsonwebtoken";

export async function GET(request) {
    try {
        const token = await request.cookies.get("token")?.value;

        if (!token) {
            return NextResponse.json({ success: false, message: "Not logged in" }, { status: 401 });
        }

        jwt.verify(token, process.env.TOKEN_SECRET);

        return NextResponse.json({ success: true, message: "Session active" });
    } catch (error) {
        return NextResponse.json({ success: false, message: "Session expired" }, { status: 401 });
    }
}
