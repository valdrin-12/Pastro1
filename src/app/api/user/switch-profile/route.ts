import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { z } from 'zod'

const switchProfileSchema = z.object({
  userId: z.string(),
  profile: z.enum(['PERSONAL', 'COMPANY'])
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    console.log('[switch-profile] incoming body:', body)
    const validatedData = switchProfileSchema.parse(body)

    // Kontrollo nëse useri ekziston
    const user = await prisma.user.findUnique({
      where: { id: validatedData.userId },
      include: { company: true }
    })

    if (!user) {
      const res = NextResponse.json(
        { error: 'Përdoruesi nuk u gjet' },
        { status: 404 }
      )
      res.headers.set('Access-Control-Allow-Origin', '*')
      res.headers.set('Access-Control-Allow-Headers', 'Content-Type')
      res.headers.set('Access-Control-Allow-Methods', 'POST, OPTIONS')
      return res
    }

    // Nëse përpiqet të switch në COMPANY por nuk ka kompani
    if (validatedData.profile === 'COMPANY' && !user.company) {
      const res = NextResponse.json(
        { error: 'Ju nuk keni regjistruar kompani. Ju lutemi regjistroni kompaninë tuaj fillimisht.' },
        { status: 400 }
      )
      res.headers.set('Access-Control-Allow-Origin', '*')
      res.headers.set('Access-Control-Allow-Headers', 'Content-Type')
      res.headers.set('Access-Control-Allow-Methods', 'POST, OPTIONS')
      return res
    }

    // Përditëso activeProfile
    const updatedUser = await prisma.user.update({
      where: { id: user.id },
      data: {
        activeProfile: validatedData.profile
      },
      include: {
        company: {
          include: {
            subscription: true
          }
        }
      }
    })

    console.log('[switch-profile] Profile switched:', updatedUser.email, 'ActiveProfile:', updatedUser.activeProfile)

    const res = NextResponse.json({
      success: true,
      message: `Profil u ndryshua në ${validatedData.profile === 'PERSONAL' ? 'Personal' : 'Kompani'}`,
      user: {
        id: updatedUser.id,
        email: updatedUser.email,
        activeProfile: updatedUser.activeProfile,
        company: updatedUser.company ? {
          id: updatedUser.company.id,
          name: updatedUser.company.name,
          status: updatedUser.company.status,
          subscription: updatedUser.company.subscription
        } : null
      }
    })

    res.headers.set('Access-Control-Allow-Origin', '*')
    res.headers.set('Access-Control-Allow-Headers', 'Content-Type')
    res.headers.set('Access-Control-Allow-Methods', 'POST, OPTIONS')
    return res

  } catch (error: any) {
    console.error('Switch profile error:', error)
    
    if (error instanceof z.ZodError) {
      const res = NextResponse.json(
        { error: 'Të dhënat e dërguara nuk janë të vlefshme', details: error.errors },
        { status: 400 }
      )
      res.headers.set('Access-Control-Allow-Origin', '*')
      res.headers.set('Access-Control-Allow-Headers', 'Content-Type')
      res.headers.set('Access-Control-Allow-Methods', 'POST, OPTIONS')
      return res
    }

    const res = NextResponse.json(
      { error: 'Gabim i brendshëm i serverit', message: String(error?.message || error) },
      { status: 500 }
    )
    res.headers.set('Access-Control-Allow-Origin', '*')
    res.headers.set('Access-Control-Allow-Headers', 'Content-Type')
    res.headers.set('Access-Control-Allow-Methods', 'POST, OPTIONS')
    return res
  }
}

// GET - Merr profilin aktiv për një user
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const userId = searchParams.get('userId')

    if (!userId) {
      const res = NextResponse.json(
        { error: 'userId është i nevojshëm' },
        { status: 400 }
      )
      res.headers.set('Access-Control-Allow-Origin', '*')
      return res
    }

    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        company: {
          include: {
            subscription: true
          }
        }
      }
    })

    if (!user) {
      const res = NextResponse.json(
        { error: 'Përdoruesi nuk u gjet' },
        { status: 404 }
      )
      res.headers.set('Access-Control-Allow-Origin', '*')
      return res
    }

    const res = NextResponse.json({
      activeProfile: user.activeProfile,
      hasCompany: !!user.company,
      company: user.company ? {
        id: user.company.id,
        name: user.company.name,
        status: user.company.status,
        subscription: user.company.subscription
      } : null
    })

    res.headers.set('Access-Control-Allow-Origin', '*')
    return res

  } catch (error: any) {
    console.error('Get active profile error:', error)
    const res = NextResponse.json(
      { error: 'Gabim i brendshëm i serverit', message: String(error?.message || error) },
      { status: 500 }
    )
    res.headers.set('Access-Control-Allow-Origin', '*')
    return res
  }
}

// Preflight for CORS
export async function OPTIONS() {
  const res = new NextResponse(null, { status: 204 })
  res.headers.set('Access-Control-Allow-Origin', '*')
  res.headers.set('Access-Control-Allow-Headers', 'Content-Type')
  res.headers.set('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
  return res
}

