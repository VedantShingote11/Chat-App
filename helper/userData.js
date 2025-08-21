import { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import jwt from "jsonwebtoken"

export const getData = (request) => {

    try{

        const token = request.cookies.get("token")?.value || "";
        const decodedToken = jwt.decode(token)

        return decodedToken;
        
    }catch(error){
        return NextResponse.json({error})
    }
}