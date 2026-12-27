import { NextResponse, NextRequest } from 'next/server'

/**
 * Get allowed origins from environment
 * Default: localhost + current domain
 */
function getAllowedOrigins(): string[] {
  const envOrigins = process.env.ALLOWED_ORIGINS || ''
  const origins = envOrigins.split(',').filter(o => o.trim())
  
  // Add localhost para development
  if (process.env.NODE_ENV === 'development') {
    origins.push('http://localhost:3000')
  }
  
  return origins
}

/**
 * Check if origin is allowed
 */
function isOriginAllowed(origin: string | null): boolean {
  if (!origin) return false
  
  const allowedOrigins = getAllowedOrigins()
  return allowedOrigins.some(allowed => {
    // Exact match ose wildcard subdomain
    if (allowed === origin) return true
    if (allowed.startsWith('*.') && origin.endsWith(allowed.slice(1))) return true
    return false
  })
}

/**
 * Get CORS headers based on request origin
 */
function getCorsHeaders(origin: string | null) {
  const isAllowed = isOriginAllowed(origin)
  
  return {
    'Access-Control-Allow-Origin': isAllowed ? (origin || '') : '',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, PATCH, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Max-Age': '86400',
    'Access-Control-Allow-Credentials': 'true',
  }
}

/**
 * Add CORS headers to a NextResponse
 */
export function addCorsHeaders(response: NextResponse, request: NextRequest): NextResponse {
  const origin = request.headers.get('origin')
  const headers = getCorsHeaders(origin)
  
  Object.entries(headers).forEach(([key, value]) => {
    if (value) response.headers.set(key, value)
  })
  return response
}

/**
 * Create a CORS preflight response for OPTIONS requests
 */
export function createCorsOptionsResponse(request: NextRequest): NextResponse {
  const origin = request.headers.get('origin')
  const headers = getCorsHeaders(origin)
  
  const response = new NextResponse(null, { status: 204 })
  Object.entries(headers).forEach(([key, value]) => {
    if (value) response.headers.set(key, value)
  })
  return response
}

/**
 * Create a JSON response with CORS headers
 */
export function corsJsonResponse(
  data: Record<string, unknown>,
  request: NextRequest,
  options?: { status?: number }
): NextResponse {
  const response = NextResponse.json(data, { status: options?.status || 200 })
  return addCorsHeaders(response, request)
}

/**
 * Create an error response with CORS headers
 */
export function corsErrorResponse(
  message: string,
  request: NextRequest,
  status: number = 500,
  details?: unknown
): NextResponse {
  const data: Record<string, unknown> = { error: message }
  if (details) {
    data.details = details
  }
  const response = NextResponse.json(data, { status })
  return addCorsHeaders(response, request)
}


