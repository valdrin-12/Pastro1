import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { z } from 'zod'
import { RequestStatus } from '@prisma/client'

// Schema për validim
const updateStatusSchema = z.object({
  status: z.nativeEnum(RequestStatus),
  estimatedPrice: z.number().optional(),
  companyNotes: z.string().optional(),
})

// PATCH - Përditëso statusin e kërkesës
export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: requestId } = await params
    const body = await request.json()

    // Validim të dhënash
    const validatedData = updateStatusSchema.parse(body)

    // Gjej kërkesën
    const serviceRequest = await prisma.serviceRequest.findUnique({
      where: { id: requestId },
      include: {
        company: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    })

    if (!serviceRequest) {
      return NextResponse.json(
        { success: false, error: 'Kërkesa nuk u gjet' },
        { status: 404 }
      )
    }

    // Përgatit të dhënat për përditësim
    const updateData: any = {
      status: validatedData.status,
    }

    // Nëse statusi është ACCEPTED, vendos acceptedAt
    if (validatedData.status === 'ACCEPTED' && serviceRequest.status !== 'ACCEPTED') {
      updateData.acceptedAt = new Date()
    }

    // Nëse statusi është COMPLETED, vendos completedAt
    if (validatedData.status === 'COMPLETED' && serviceRequest.status !== 'COMPLETED') {
      updateData.completedAt = new Date()
    }

    // Shto çmimin e vlerësuar nëse është dhënë
    if (validatedData.estimatedPrice !== undefined) {
      updateData.estimatedPrice = validatedData.estimatedPrice
    }

    // Shto shënimet e kompanisë nëse janë dhënë
    if (validatedData.companyNotes !== undefined) {
      updateData.companyNotes = validatedData.companyNotes
    }

    // Përditëso kërkesën
    const updatedRequest = await prisma.serviceRequest.update({
      where: { id: requestId },
      data: updateData,
      include: {
        user: {
          select: {
            id: true,
            email: true,
            fullName: true,
          },
        },
        company: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    })

    console.log('[PATCH /api/service-requests/[id]/status] Status updated:', requestId, 'to', validatedData.status)

    return NextResponse.json(
      {
        success: true,
        request: updatedRequest,
        message: 'Statusi u përditësua me sukses',
      },
      {
        headers: {
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'PATCH, OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type',
        },
      }
    )
  } catch (error) {
    console.error('[PATCH /api/service-requests/[id]/status] Error:', error)

    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          success: false,
          error: 'Të dhënat nuk janë të vlefshme',
          details: error.errors,
        },
        {
          status: 400,
          headers: {
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'PATCH, OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type',
          },
        }
      )
    }

    return NextResponse.json(
      {
        success: false,
        error: 'Gabim në përditësimin e statusit',
      },
      {
        status: 500,
        headers: {
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'PATCH, OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type',
        },
      }
    )
  }
}

// OPTIONS - Për CORS
export async function OPTIONS() {
  return NextResponse.json(
    {},
    {
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'PATCH, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
      },
    }
  )
}

