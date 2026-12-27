import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { addPublicCorsHeaders, optionsPublic } from '@/lib/cors-helpers'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const categoryId = searchParams.get('categoryId')
    const includeCategory = searchParams.get('includeCategory') === 'true'

    const where: any = {}
    if (categoryId) {
      where.categoryId = categoryId
    }

    const services = await prisma.service.findMany({
      where,
      include: includeCategory ? {
        category: true
      } : undefined,
      orderBy: {
        name: 'asc'
      }
    })

    const res = NextResponse.json({
      success: true,
      services: services || []
    })
    
    return addPublicCorsHeaders(res)
  } catch (error: any) {
    console.error('Error fetching services:', error)
    const res = NextResponse.json(
      { 
        error: 'Failed to fetch services',
        details: process.env.NODE_ENV === 'development' ? error?.message : undefined
      },
      { status: 500 }
    )
    return addPublicCorsHeaders(res)
  }
}

export async function OPTIONS() {
  return optionsPublic()
}
