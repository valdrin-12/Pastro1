import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function middleware(request: NextRequest) {
  // Check for security headers
  const allowedOrigins = process.env.ALLOWED_ORIGINS?.split(',') || []
  const origin = request.headers.get('origin')

  // Only apply CORS to API routes
  if (request.nextUrl.pathname.startsWith('/api/')) {
    const isAllowed = !origin || allowedOrigins.some(allowed => {
      if (allowed === origin) return true
      if (allowed.startsWith('*.') && origin.endsWith(allowed.slice(1))) return true
      return false
    })

    // Allow public endpoints without CORS check
    const publicEndpoints = ['/api/health', '/api/cities', '/api/services']
    const isPublic = publicEndpoints.some(ep => request.nextUrl.pathname.startsWith(ep))

    if (!isPublic && !isAllowed && origin) {
      return new NextResponse('Forbidden', { status: 403 })
    }
  }

  // Add security headers
  const response = NextResponse.next()
  response.headers.set('X-Content-Type-Options', 'nosniff')
  response.headers.set('X-Frame-Options', 'SAMEORIGIN')
  response.headers.set('X-XSS-Protection', '1; mode=block')
  response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin')

  return response
}

export const config = {
  matcher: ['/api/:path*'],
}
