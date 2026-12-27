import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { z } from 'zod'
import { ServiceType, RequestStatus } from '@prisma/client'

// Schema për validim
const createServiceRequestSchema = z.object({
  companyId: z.string().min(1, 'ID e kompanisë është e detyrueshme'),
  serviceType: z.nativeEnum(ServiceType).default(ServiceType.ONE_TIME),
  preferredDate: z.string().optional(), // Do të konvertohet në DateTime
  preferredTime: z.string().optional(),
  address: z.string().min(5, 'Adresa duhet të jetë të paktën 5 karaktere'),
  city: z.string().min(2, 'Qyteti është i detyrueshëm'),
  numberOfRooms: z.number().int().positive().optional(),
  serviceDetails: z.string().optional(),
  specialNotes: z.string().optional(),
  clientName: z.string().min(2, 'Emri i klientit është i detyrueshëm'),
  clientEmail: z.string().email('Email-i nuk është i vlefshëm'),
  clientPhone: z.string().min(5, 'Telefoni është i detyrueshëm'),
  userId: z.string().optional(), // Nëse përdoruesi është i kyçur
})

// GET - Merr kërkesat (për kompani ose përdorues)
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const companyId = searchParams.get('companyId')
    const userId = searchParams.get('userId')

    if (companyId) {
      // Merr kërkesat për një kompani
      const requests = await prisma.serviceRequest.findMany({
        where: {
          companyId: companyId,
        },
        orderBy: {
          createdAt: 'desc',
        },
        include: {
          user: {
            select: {
              id: true,
              email: true,
              fullName: true,
              firstName: true,
              lastName: true,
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

      return NextResponse.json(
        {
          success: true,
          requests: requests,
        },
        {
          headers: {
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type',
          },
        }
      )
    }

    if (userId) {
      // Merr kërkesat e një përdoruesi
      const requests = await prisma.serviceRequest.findMany({
        where: {
          userId: userId,
        },
        orderBy: {
          createdAt: 'desc',
        },
        include: {
          company: {
            select: {
              id: true,
              name: true,
              phone: true,
            },
          },
        },
      })

      return NextResponse.json(
        {
          success: true,
          requests: requests,
        },
        {
          headers: {
            'Access-Control-Allow-Origin': '*',
            'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type',
          },
        }
      )
    }

    return NextResponse.json(
      { success: false, error: 'Duhet të jepet companyId ose userId' },
      { status: 400 }
    )
  } catch (error) {
    console.error('[GET /api/service-requests] Error:', error)
    return NextResponse.json(
      { success: false, error: 'Gabim në marrjen e kërkesave' },
      { status: 500 }
    )
  }
}

// POST - Krijo një kërkesë të re
export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    // Validim të dhënash
    const validatedData = createServiceRequestSchema.parse(body)

    // Kontrollo nëse kompania ekziston
    const company = await prisma.company.findUnique({
      where: { id: validatedData.companyId },
    })

    if (!company) {
      return NextResponse.json(
        { success: false, error: 'Kompania nuk u gjet' },
        { status: 404 }
      )
    }

    // Konverto preferredDate në DateTime nëse ekziston
    let preferredDate: Date | null = null
    if (validatedData.preferredDate) {
      preferredDate = new Date(validatedData.preferredDate)
      if (isNaN(preferredDate.getTime())) {
        return NextResponse.json(
          { success: false, error: 'Data e preferuar nuk është e vlefshme' },
          { status: 400 }
        )
      }
    }

    // Krijo kërkesën
    const serviceRequest = await prisma.serviceRequest.create({
      data: {
        companyId: validatedData.companyId,
        userId: validatedData.userId || null,
        serviceType: validatedData.serviceType,
        preferredDate: preferredDate,
        preferredTime: validatedData.preferredTime || null,
        address: validatedData.address,
        city: validatedData.city,
        numberOfRooms: validatedData.numberOfRooms || null,
        serviceDetails: validatedData.serviceDetails || null,
        specialNotes: validatedData.specialNotes || null,
        clientName: validatedData.clientName,
        clientEmail: validatedData.clientEmail,
        clientPhone: validatedData.clientPhone,
        status: RequestStatus.PENDING,
      },
      include: {
        company: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    })

    console.log('[POST /api/service-requests] Kërkesa u krijua:', serviceRequest.id)

    return NextResponse.json(
      {
        success: true,
        request: serviceRequest,
        message: 'Kërkesa u dërgua me sukses! Kompania do t\'ju kontaktojë së shpejti.',
      },
      {
        status: 201,
        headers: {
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
          'Access-Control-Allow-Headers': 'Content-Type',
        },
      }
    )
  } catch (error) {
    console.error('[POST /api/service-requests] Error:', error)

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
            'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
            'Access-Control-Allow-Headers': 'Content-Type',
          },
        }
      )
    }

    return NextResponse.json(
      {
        success: false,
        error: 'Gabim në krijimin e kërkesës',
      },
      {
        status: 500,
        headers: {
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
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
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
      },
    }
  )
}

