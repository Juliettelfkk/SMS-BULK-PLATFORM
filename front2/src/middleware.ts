import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'
 
export function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;

  //public pathes , these shouldn't be visit by authenticated users (has token)
  const isPublicPath = path === '/' ||  path ===  '/login';

  //extract the token from the local storage
const token = request.cookies.get('token')?.value;
  //if is public path and has token redirect him to dashboard
  if(isPublicPath && token){
    return NextResponse.redirect(new URL('/dashboard', request.nextUrl));
  }

  //if is not public path and has no token redirect him to login page
  if(!isPublicPath && !token){
    return NextResponse.redirect(new URL('/login', request.nextUrl));
  }
  return NextResponse.next(); 


}
 
// See "Matching Paths" below to learn more
export const config = {
  matcher: [
    '/' , 
    '/login' , 
    '/dashboard' ,
    '/dashboard/campagne' ,
    '/dashboard/contact' ,
    '/dashboard/template' ,
    '/dashboard/InstantSMS' ,
    '/dashboard/roles' ,
    '/dashboard/users' ,
    '/dashboard/settings' ,
    '/dashboard/analytics'

  ]
}