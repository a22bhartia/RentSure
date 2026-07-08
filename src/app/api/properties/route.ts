import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { propertySchema } from '@/lib/validations'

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
    const { searchParams } = new URL(request.url)
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '12')
    const skip = (page - 1) * limit

    // Build where clause for filtering
    const where: any = {
      isAvailable: true,
    }

    // Add filters
    if (searchParams.get('city')) {
      where.city = { contains: searchParams.get('city'), mode: 'insensitive' }
    }
    if (searchParams.get('state')) {
      where.state = { contains: searchParams.get('state'), mode: 'insensitive' }
    }
    if (searchParams.get('country')) {
      where.country = { contains: searchParams.get('country'), mode: 'insensitive' }
    }
    if (searchParams.get('propertyType')) {
      where.propertyType = searchParams.get('propertyType')
    }
    if (searchParams.get('minPrice')) {
      where.price = { ...where.price, gte: parseFloat(searchParams.get('minPrice')!) }
    }
    if (searchParams.get('maxPrice')) {
      where.price = { ...where.price, lte: parseFloat(searchParams.get('maxPrice')!) }
    }
    if (searchParams.get('minBedrooms')) {
      where.bedrooms = { ...where.bedrooms, gte: parseInt(searchParams.get('minBedrooms')!) }
    }
    if (searchParams.get('maxBedrooms')) {
      where.bedrooms = { ...where.bedrooms, lte: parseInt(searchParams.get('maxBedrooms')!) }
    }
    if (searchParams.get('minBathrooms')) {
      where.bathrooms = { ...where.bathrooms, gte: parseFloat(searchParams.get('minBathrooms')!) }
    }
    if (searchParams.get('maxBathrooms')) {
      where.bathrooms = { ...where.bathrooms, lte: parseFloat(searchParams.get('maxBathrooms')!) }
    }

    // Add amenity filters
    const amenities = ['furnished', 'petFriendly', 'parking', 'wifi', 'airConditioning', 'heating', 'laundry', 'gym', 'pool', 'balcony', 'garden']
    amenities.forEach(amenity => {
      if (searchParams.get(amenity) === 'true') {
        where[amenity] = true
      }
    })

    // Add text search
    if (searchParams.get('query')) {
      where.OR = [
        { title: { contains: searchParams.get('query'), mode: 'insensitive' } },
        { description: { contains: searchParams.get('query'), mode: 'insensitive' } },
        { address: { contains: searchParams.get('query'), mode: 'insensitive' } },
      ]
    }

    // Build orderBy clause
    let orderBy: any = { createdAt: 'desc' }
    const sortBy = searchParams.get('sortBy')
    if (sortBy === 'price_asc') orderBy = { price: 'asc' }
    if (sortBy === 'price_desc') orderBy = { price: 'desc' }
    if (sortBy === 'rating_desc') orderBy = { reviews: { _count: 'desc' } }

    const [properties, total] = await Promise.all([
      prisma.property.findMany({
        where,
        orderBy,
        skip,
        take: limit,
        include: {
          owner: {
            select: {
              id: true,
              name: true,
              isVerified: true,
            }
          },
          reviews: {
            select: {
              rating: true,
            }
          },
          _count: {
            select: {
              reviews: true,
            }
          }
        }
      }),
      prisma.property.count({ where })
    ])

    // Calculate average ratings
    const propertiesWithRatings = properties.map(property => {
      const avgRating = property.reviews.length > 0 
        ? property.reviews.reduce((sum, review) => sum + review.rating, 0) / property.reviews.length
        : 0
      
      return {
        ...property,
        images: parseImages(property.images),
        averageRating: Math.round(avgRating * 10) / 10,
        reviewCount: property._count.reviews,
      }
    })

    return NextResponse.json({
      properties: propertiesWithRatings,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      }
    })
  } catch (error) {
    console.error('Error fetching properties:', error)
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user?.id) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      )
    }

    const body = await request.json()
    const validatedData = propertySchema.parse(body)

    const property = await prisma.property.create({
      data: {
        ...validatedData,
        images: JSON.stringify(validatedData.images),
        ownerId: session.user.id,
      },
      include: {
        owner: {
          select: {
            id: true,
            name: true,
            isVerified: true,
          }
        }
      }
    })

    return NextResponse.json(
      {
        ...property,
        images: parseImages(property.images),
      },
      { status: 201 }
    )
  } catch (error) {
    console.error('Error creating property:', error)
    
    if (error instanceof Error && error.name === 'ZodError') {
      return NextResponse.json(
        { error: 'Invalid input data' },
        { status: 400 }
      )
    }

    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
