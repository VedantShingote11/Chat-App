import { NextResponse } from 'next/server'
import { NextRequest } from 'next/server'
import jwt from "jsonwebtoken"


export function middleware(request) {
    const path = request.nextUrl.pathname

    const isPublicPath = path === '/login' || path === '/register'

    const token = request.cookies.get('token')?.value || ''

    if (token) {
        try {

            const decoded = jwt.decode(token)

            if (isPublicPath) {
                return NextResponse.redirect(new URL(`/chat`, request.nextUrl));
            }
        } catch (error) {
            console.error("Token verification failed:", error.message);

            return NextResponse.redirect(new URL("/login", request.nextUrl));
        }
    } else if (!isPublicPath) {
        return NextResponse.redirect(new URL("/login", request.nextUrl));
    }

    return NextResponse.next();
}


export const config = {
    matcher: [
        "/",
        // "/profile",
        "/login",
        "/register",
        "/chat/:path*",
    ]
}


