import { NextResponse,type NextRequest } from "next/server"
import { sessionCookie,validToken } from "@/lib/auth/cookie"
import { verifySession } from "@/lib/auth/session"

export async function proxy(request:NextRequest){
  const {pathname,searchParams}=request.nextUrl
  const api=pathname.startsWith("/api/updates")
  const admin=api ? searchParams.get("panel")==="admin" : pathname.split("/")[1]==="admin"
  const navigation=!api && (request.method==="GET" || request.method==="HEAD")
  const token=request.cookies.get(sessionCookie)?.value
  const headers={"Cache-Control":"private, no-store"}

  function deny(status:401|403|503,reason:string){
    const response=navigation
      ? NextResponse.redirect(new URL("/?access="+reason+(admin?"":"#customer"),request.url),{headers})
      : new NextResponse(null,{status,headers})
    if(status===401 && token!==undefined) response.cookies.delete(sessionCookie)
    return response
  }

  if(!validToken(token)) return deny(401,token?"expired":admin?"admin-login":"login")
  try {
    const user=await verifySession(token)
    if(!user) return deny(401,"expired")
    if(user.admin!==admin){
      if(navigation && user.admin) return NextResponse.redirect(new URL("/admin",request.url),{headers})
      return deny(403,"forbidden")
    }
    return NextResponse.next({headers})
  } catch {
    // A database outage must never grant access or sign out a valid session.
    return deny(503,"unavailable")
  }
}

export const config={matcher:["/user/:path*","/admin/:path*","/api/updates/:path*"]}
