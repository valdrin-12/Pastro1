import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '../auth/[...nextauth]/route'
import prisma from '@/lib/prisma'
import { z } from 'zod'

const updateCompanySchema = z.object({
  userId: z.string().optional(), // Optional: për kompatibilitet me sistemin aktual
  phone: z.string().min(8).optional(),
  description: z.string().optional(),
  cities: z.array(z.string()).optional(), // Array i city IDs
  services: z.array(z.object({
    serviceId: z.string(),
    price: z.number().positive()
  })).optional()
})

export async function GET(request: NextRequest) {
  try {
    // Merr userId nga query params ose session
    const { searchParams } = new URL(request.url)
    const userIdFromQuery = searchParams.get('userId')
    
    let userId: string | null = null
    
    // Provo me session (next-auth)
    try {
      const session = await getServerSession(authOptions)
      if (session?.user?.id) {
        userId = session.user.id
      }
    } catch (e) {
      // Session nuk funksionon, përdor userId nga query
    }
    
    // Nëse nuk ka session, përdor userId nga query
    if (!userId && userIdFromQuery) {
      userId = userIdFromQuery
    }
    
    if (!userId) {
      const res = NextResponse.json(
        { error: 'Unauthorized - userId është i nevojshëm' },
        { status: 401 }
      )
      res.headers.set('Access-Control-Allow-Origin', '*')
      return res
    }

    const company = await prisma.company.findUnique({
      where: {
        userId: userId
      },
      include: {
        companyCities: {
          include: {
            city: true
          }
        },
        companyServices: {
          include: {
            service: true
          }
        }
      }
    })

    if (!company) {
      return NextResponse.json(
        { error: 'Company not found' },
        { status: 404 }
      )
    }

    return NextResponse.json({
      success: true,
      company: {
        id: company.id,
        name: company.name,
        phone: company.phone,
        description: company.description,
        status: company.status,
        isActive: company.isActive,
        logo: company.logo,
        cities: company.companyCities.map(cc => ({
          id: cc.city.id,
          name: cc.city.name
        })),
        services: company.companyServices.map(cs => ({
          serviceId: cs.service.id,
          serviceName: cs.service.name,
          price: cs.price
        })),
        createdAt: company.createdAt,
        updatedAt: company.updatedAt
      }
    })
  } catch (error) {
    console.error('Error fetching company profile:', error)
    return NextResponse.json(
      { error: 'Failed to fetch company profile' },
      { status: 500 }
    )
  }
}

// PATCH - Përditëso të dhënat e kompanisë (përveç emrit)
export async function PATCH(request: NextRequest) {
  try {
    const body = await request.json()
    console.log('[company/profile] PATCH incoming body:', body)
    
    const validatedData = updateCompanySchema.parse(body)
    
    // Merr userId nga session ose nga body
    let userId: string | null = null
    
    // Provo me session (next-auth)
    try {
      const session = await getServerSession(authOptions)
      if (session?.user?.id) {
        userId = session.user.id
      }
    } catch (e) {
      // Session nuk funksionon, përdor userId nga body
    }
    
    // Nëse nuk ka session, përdor userId nga body
    if (!userId && validatedData.userId) {
      userId = validatedData.userId
    }
    
    if (!userId) {
      const res = NextResponse.json(
        { error: 'Unauthorized - userId është i nevojshëm' },
        { status: 401 }
      )
      res.headers.set('Access-Control-Allow-Origin', '*')
      res.headers.set('Access-Control-Allow-Headers', 'Content-Type')
      res.headers.set('Access-Control-Allow-Methods', 'PATCH, OPTIONS')
      return res
    }

    // Kontrollo nëse useri ka kompani
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: { company: true }
    })

    if (!user) {
      const res = NextResponse.json(
        { error: 'Përdoruesi nuk u gjet' },
        { status: 404 }
      )
      res.headers.set('Access-Control-Allow-Origin', '*')
      res.headers.set('Access-Control-Allow-Headers', 'Content-Type')
      res.headers.set('Access-Control-Allow-Methods', 'PATCH, OPTIONS')
      return res
    }

    if (!user.company) {
      const res = NextResponse.json(
        { error: 'Ju nuk keni kompani të regjistruar' },
        { status: 404 }
      )
      res.headers.set('Access-Control-Allow-Origin', '*')
      res.headers.set('Access-Control-Allow-Headers', 'Content-Type')
      res.headers.set('Access-Control-Allow-Methods', 'PATCH, OPTIONS')
      return res
    }

    // Përditëso kompaninë në transaction
    const result = await prisma.$transaction(async (tx) => {
      // Përditëso të dhënat bazë (përveç emrit)
      const updateData: any = {}
      if (validatedData.phone) updateData.phone = validatedData.phone
      if (validatedData.description !== undefined) updateData.description = validatedData.description

      const updatedCompany = await tx.company.update({
        where: { id: user.company!.id },
        data: updateData
      })

      // Përditëso qytetet nëse janë dhënë
      if (validatedData.cities !== undefined) {
        // Fshi qytetet e vjetra
        await tx.companyCity.deleteMany({
          where: { companyId: user.company!.id }
        })

        // Shto qytetet e reja
        if (validatedData.cities.length > 0) {
          await tx.companyCity.createMany({
            data: validatedData.cities.map(cityId => ({
              companyId: user.company!.id,
              cityId: cityId
            }))
          })
        }
      }

      // Përditëso shërbimet nëse janë dhënë
      if (validatedData.services !== undefined) {
        // Fshi shërbimet e vjetra
        await tx.companyService.deleteMany({
          where: { companyId: user.company!.id }
        })

        // Shto shërbimet e reja
        if (validatedData.services.length > 0) {
          await tx.companyService.createMany({
            data: validatedData.services.map(service => ({
              companyId: user.company!.id,
              serviceId: service.serviceId,
              price: service.price
            }))
          })
        }
      }

      // Merr kompaninë e përditësuar me të gjitha relacionet
      const finalCompany = await tx.company.findUnique({
        where: { id: user.company!.id },
        include: {
          companyCities: {
            include: { city: true }
          },
          companyServices: {
            include: { service: true }
          }
        }
      })

      return finalCompany
    })

    console.log('[company/profile] Company updated successfully:', result?.id)

    const res = NextResponse.json({
      success: true,
      message: 'Të dhënat e kompanisë u përditësuan me sukses',
      company: {
        id: result!.id,
        name: result!.name, // Emri nuk ndryshon
        phone: result!.phone,
        description: result!.description,
        status: result!.status,
        cities: result!.companyCities.map(cc => ({
          id: cc.city.id,
          name: cc.city.name
        })),
        services: result!.companyServices.map(cs => ({
          serviceId: cs.service.id,
          serviceName: cs.service.name,
          price: cs.price
        }))
      }
    })

    res.headers.set('Access-Control-Allow-Origin', '*')
    res.headers.set('Access-Control-Allow-Headers', 'Content-Type')
    res.headers.set('Access-Control-Allow-Methods', 'PATCH, OPTIONS')
    return res

  } catch (error: any) {
    console.error('Error updating company profile:', error)
    
    if (error instanceof z.ZodError) {
      const res = NextResponse.json(
        { error: 'Të dhënat e dërguara nuk janë të vlefshme', details: error.errors },
        { status: 400 }
      )
      res.headers.set('Access-Control-Allow-Origin', '*')
      res.headers.set('Access-Control-Allow-Headers', 'Content-Type')
      res.headers.set('Access-Control-Allow-Methods', 'PATCH, OPTIONS')
      return res
    }

    const res = NextResponse.json(
      { error: 'Gabim i brendshëm i serverit', message: String(error?.message || error) },
      { status: 500 }
    )
    res.headers.set('Access-Control-Allow-Origin', '*')
    res.headers.set('Access-Control-Allow-Headers', 'Content-Type')
    res.headers.set('Access-Control-Allow-Methods', 'PATCH, OPTIONS')
    return res
  }
}

// OPTIONS për CORS
export async function OPTIONS() {
  const res = new NextResponse(null, { status: 204 })
  res.headers.set('Access-Control-Allow-Origin', '*')
  res.headers.set('Access-Control-Allow-Headers', 'Content-Type')
  res.headers.set('Access-Control-Allow-Methods', 'GET, PATCH, OPTIONS')
  return res
}
