// middleware.ts
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

// Define required permissions for each route
const routePermissions: Record<string, string[]> = {
  '/dashboard/users': ['view_users', 'manage_users'],
  '/dashboard/roles': ['view_roles', 'manage_roles'],
  '/dashboard/campagne': ['manage_campaigns'],
  '/dashboard/template': ['manage_templates'],
  '/dashboard/InstantSMS': ['send_instant_sms', 'view_instant_sms'],
  '/dashboard/analytics': ['manage_analytics'],
  '/dashboard/History': ['view_history'],
  '/dashboard/settings': ['view_settings', 'manage_settings'],
  '/dashboard/contact': ['manage_contacts'],
  '/dashboard/contact/lists': ['view_contacts', 'import_contacts'],
  '/dashboard/contact/groups': ['manage_contact_groups'],
  '/dashboard/contact/blacklist': ['manage_blacklists'],
  '/dashboard/campagne/Types': ['manage_types'],
};

export function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;

  // Public paths that don't require authentication
  const isPublicPath = path === '/' || path === '/login';

  // Get token from cookies
  const token = request.cookies.get('token')?.value;
  
  // Authentication check (as you had before)
  if (isPublicPath && token) {
    return NextResponse.redirect(new URL('/dashboard', request.nextUrl));
  }

  if (!isPublicPath && !token) {
    return NextResponse.redirect(new URL('/login', request.nextUrl));
  }

  // Authorization check for protected routes
  if (!isPublicPath && token) {
    // Get the required permissions for this route
    const requiredPermissions = getRequiredPermissions(path);
    
    if (requiredPermissions.length > 0) {
      // Get user permissions from the user cookie
      const userCookie = request.cookies.get('user')?.value;
      let userPermissions: string[] = [];
      
      if (userCookie) {
        try {
          const user = JSON.parse(userCookie);
          userPermissions = user.permissions || [];
          
          // Check if user has any required permission
          const hasPermission = requiredPermissions.some(
            permission => userPermissions.includes(permission)
          );
          
          if (!hasPermission) {
            // Redirect to dashboard or forbidden page
            return NextResponse.redirect(new URL('/dashboard?error=forbidden', request.nextUrl));
          }
        } catch (e) {
          console.error('Failed to parse user permissions', e);
          // On error, redirect to login
          return NextResponse.redirect(new URL('/login', request.nextUrl));
        }
      }
    }
  }
  
  return NextResponse.next();
}

// Helper function to get required permissions for a route
function getRequiredPermissions(path: string): string[] {
  // Exact match
  if (routePermissions[path]) {
    return routePermissions[path];
  }
  
  // Check for parent paths (for nested routes)
  for (const route in routePermissions) {
    if (path.startsWith(route + '/')) {
      return routePermissions[route];
    }
  }
  
  // Dynamic routes handling (like /dashboard/campagne/123)
  const segments = path.split('/');
  if (segments.length > 3) {
    const parentPath = segments.slice(0, 3).join('/');
    if (routePermissions[parentPath]) {
      return routePermissions[parentPath];
    }
  }
  
  return [];
}

// Matcher configuration
export const config = {
  matcher: [
    '/',
    '/login',
    '/dashboard/:path*', // This will match all routes under /dashboard
  ]
};