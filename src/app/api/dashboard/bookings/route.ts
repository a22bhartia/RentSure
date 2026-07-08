import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export const dynamic = 'force-dynamic'

function parseImages(images: string): string[] {
  try {
    const parsed = JSON.parse(images)
    return Array.isArray(parsed) ? parsed.filter((image): image is string => typeof image === 'string') : []
  } catch {
    return []
  }
}

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const bookings = await prisma.booking.findMany({
      where: {
        property: {
          ownerId: session.user.id,
        }
      },
      include: {
        property: {
          select: {
            id: true,
            title: true,
            images: true,
          }
        },
        tenant: {
          select: {
            id: true,
            name: true,
            isVerified: true,
          }
        }
      },
      orderBy: {
        createdAt: 'desc',
      }
    })

    return NextResponse.json({
      bookings: bookings.map((booking) => ({
        ...booking,
        property: {
          ...booking.property,
          images: parseImages(booking.property.images),
        },
      })),
    })
  } catch (error) {
    console.error('Error fetching user bookings:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
