import { NextRequest, NextResponse } from 'next/server'

/**
 * Helper for public endpoints (cities, services, etc.)
 * These endpoints have relaxed CORS since they're read-only
 */
export function addPublicCorsHeaders(response: NextResponse): NextResponse {
  response.headers.set('Access-Control-Allow-Origin', '*')
  response.headers.set('Access-Control-Allow-Methods', 'GET, OPTIONS')
  response.headers.set('Access-Control-Allow-Headers', 'Content-Type')
  response.headers.set('Access-Control-Max-Age', '86400')
  return response
}

/**
 * Handle OPTIONS requests for public endpoints
 */
export function optionsPublic(): NextResponse {
  return addPublicCorsHeaders(new NextResponse(null, { status: 204 }))
}

/**
 * Helper for protected endpoints (auth required)
 */
export function addProtectedCorsHeaders(
  response: NextResponse,
  request: NextRequest
): NextResponse {
  const allowedOrigins = process.env.ALLOWED_ORIGINS?.split(',') || []
  const origin = request.headers.get('origin')

  if (origin && allowedOrigins.includes(origin)) {
    response.headers.set('Access-Control-Allow-Origin', origin)
    response.headers.set('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS')
    response.headers.set('Access-Control-Allow-Headers', 'Content-Type, Authorization')
    response.headers.set('Access-Control-Allow-Credentials', 'true')
  }

  return response
}

/**
 * Handle OPTIONS requests for protected endpoints
 */
export function optionsProtected(request: NextRequest): NextResponse {
  return addProtectedCorsHeaders(new NextResponse(null, { status: 204 }), request)
}
