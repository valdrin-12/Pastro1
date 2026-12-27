import { NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { addPublicCorsHeaders, optionsPublic } from '@/lib/cors-helpers'

export async function GET() {
  try {
    const cities = await prisma.city.findMany({
      orderBy: {
        name: 'asc'
      }
    })

    const res = NextResponse.json({
      success: true,
      cities
    })
    
    return addPublicCorsHeaders(res)
  } catch (error) {
    console.error('Error fetching cities:', error)
    const res = NextResponse.json(
      { error: 'Failed to fetch cities' },
      { status: 500 }
    )
    return addPublicCorsHeaders(res)
  }
}

// Preflight for CORS
export async function OPTIONS() {
  return optionsPublic()
}
