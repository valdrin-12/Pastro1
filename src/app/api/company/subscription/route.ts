import { NextRequest, NextResponse } from 'next/server'
import prisma from '@/lib/prisma'
import { z } from 'zod'

const subscriptionSchema = z.object({
  companyId: z.string(),
  amount: z.number().positive(),
  paymentMethod: z.string().min(1),
  cardLast4: z.string().optional(),
  plan: z.enum(['MONTHLY', 'YEARLY']).default('MONTHLY')
})

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    console.log('[subscription] incoming body:', body)
    const validatedData = subscriptionSchema.parse(body)

    // Kontrollo nëse kompania ekziston
    const company = await prisma.company.findUnique({
      where: { id: validatedData.companyId },
      include: { subscription: true }
    })

    if (!company) {
      const res = NextResponse.json(
        { error: 'Kompania nuk u gjet' },
        { status: 404 }
      )
      res.headers.set('Access-Control-Allow-Origin', '*')
      res.headers.set('Access-Control-Allow-Headers', 'Content-Type')
      res.headers.set('Access-Control-Allow-Methods', 'POST, OPTIONS')
      return res
    }

    // Nëse ka subscription aktiv, anulo atë të vjetër dhe krijo të re
    const result = await prisma.$transaction(async (tx) => {
      // Nëse ka subscription të vjetër, vendos statusin në CANCELLED
      if (company.subscription) {
        await tx.subscription.update({
          where: { id: company.subscription.id },
          data: { status: 'CANCELLED' }
        })
      }

      // Llogarit datën e skadimit (30 ditë për MONTHLY, 365 për YEARLY)
      const daysToAdd = validatedData.plan === 'MONTHLY' ? 30 : 365
      const expiresAt = new Date()
      expiresAt.setDate(expiresAt.getDate() + daysToAdd)

      // Krijo subscription të re
      const subscription = await tx.subscription.create({
        data: {
          companyId: company.id,
          plan: validatedData.plan,
          amount: validatedData.amount,
          status: 'ACTIVE',
          startDate: new Date(),
          expiresAt: expiresAt,
          paymentMethod: validatedData.paymentMethod,
          cardLast4: validatedData.cardLast4 || null
        }
      })

      console.log('[subscription] Subscription created:', subscription.id, 'Expires at:', expiresAt)

      return { subscription }
    })

    const res = NextResponse.json({
      success: true,
      message: 'Abonimi u regjistrua me sukses',
      subscription: result.subscription
    })

    res.headers.set('Access-Control-Allow-Origin', '*')
    res.headers.set('Access-Control-Allow-Headers', 'Content-Type')
    res.headers.set('Access-Control-Allow-Methods', 'POST, OPTIONS')
    return res

  } catch (error: any) {
    console.error('Subscription error:', error)
    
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

// GET - Merr subscription për një kompani
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const companyId = searchParams.get('companyId')

    if (!companyId) {
      const res = NextResponse.json(
        { error: 'companyId është i nevojshëm' },
        { status: 400 }
      )
      res.headers.set('Access-Control-Allow-Origin', '*')
      return res
    }

    const company = await prisma.company.findUnique({
      where: { id: companyId },
      include: { subscription: true }
    })

    if (!company) {
      const res = NextResponse.json(
        { error: 'Kompania nuk u gjet' },
        { status: 404 }
      )
      res.headers.set('Access-Control-Allow-Origin', '*')
      return res
    }

    const res = NextResponse.json({
      subscription: company.subscription
    })

    res.headers.set('Access-Control-Allow-Origin', '*')
    return res

  } catch (error: any) {
    console.error('Get subscription error:', error)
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

