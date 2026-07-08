'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import { Navigation } from '@/components/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { 
  Building2, 
  Plus, 
  Eye, 
  Edit, 
  Trash2, 
  Calendar,
  DollarSign,
  Star,
  User,
  Shield
} from 'lucide-react'
import Link from 'next/link'
import { formatPrice, formatDate } from '@/lib/utils'
import Image from 'next/image'

interface Property {
  id: string
  title: string
  description: string
  address: string
  city: string
  state: string
  price: number
  currency: string
  propertyType: string
  bedrooms: number
  bathrooms: number
  images: string[]
  isAvailable: boolean
  createdAt: string
  _count: {
    bookings: number
    reviews: number
  }
}

interface Booking {
  id: string
  startDate: string
  endDate: string
  totalPrice: number
  status: string
  message?: string
  createdAt: string
  property: {
    id: string
    title: string
    images: string[]
  }
  tenant: {
    id: string
    name: string
    isVerified: boolean
  }
}

interface UserStats {
  totalProperties: number
  totalBookings: number
  totalRevenue: number
  averageRating: number
}

export default function DashboardPage() {
  const { data: session } = useSession()
  const [properties, setProperties] = useState<Property[]>([])
  const [bookings, setBookings] = useState<Booking[]>([])
  const [stats, setStats] = useState<UserStats>({
    totalProperties: 0,
    totalBookings: 0,
    totalRevenue: 0,
    averageRating: 0,
  })
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<'properties' | 'bookings'>('properties')

  useEffect(() => {
    if (session?.user?.id) {
      fetchDashboardData()
    }
  }, [session])

  const fetchDashboardData = async () => {
    try {
      const [propertiesRes, bookingsRes] = await Promise.all([
        fetch('/api/dashboard/properties'),
        fetch('/api/dashboard/bookings'),
      ])

      if (propertiesRes.ok) {
        const propertiesData = await propertiesRes.json()
        setProperties(propertiesData.properties)
        setStats(prev => ({
          ...prev,
          totalProperties: propertiesData.properties.length,
        }))
      }

      if (bookingsRes.ok) {
        const bookingsData = await bookingsRes.json()
        setBookings(bookingsData.bookings)
        setStats(prev => ({
          ...prev,
          totalBookings: bookingsData.bookings.length,
          totalRevenue: bookingsData.bookings.reduce((sum: number, booking: Booking) => 
            booking.status === 'confirmed' ? sum + booking.totalPrice : sum, 0
          ),
        }))
      }
    } catch (error) {
      console.error('Error fetching dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleDeleteProperty = async (propertyId: string) => {
    if (!confirm('Are you sure you want to delete this property?')) return

    try {
      const response = await fetch(`/api/properties/${propertyId}`, {
        method: 'DELETE',
      })

      if (response.ok) {
        setProperties(prev => prev.filter(p => p.id !== propertyId))
        setStats(prev => ({ ...prev, totalProperties: prev.totalProperties - 1 }))
      }
    } catch (error) {
      console.error('Error deleting property:', error)
    }
  }

  const handleBookingStatusUpdate = async (bookingId: string, status: string) => {
    try {
      const response = await fetch(`/api/bookings/${bookingId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ status }),
      })

      if (response.ok) {
        setBookings(prev => prev.map(booking => 
          booking.id === bookingId ? { ...booking, status } : booking
        ))
      }
    } catch (error) {
      console.error('Error updating booking status:', error)
    }
  }

  if (!session) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navigation />
        <div className="flex items-center justify-center py-12">
          <Card>
            <CardContent className="p-6 text-center">
              <p className="text-lg">Please sign in to access your dashboard</p>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-600">Welcome back, {session.user.name}!</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <Building2 className="h-8 w-8 text-blue-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Properties</p>
                  <p className="text-2xl font-bold">{stats.totalProperties}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <Calendar className="h-8 w-8 text-green-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Bookings</p>
                  <p className="text-2xl font-bold">{stats.totalBookings}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <DollarSign className="h-8 w-8 text-yellow-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Revenue</p>
                  <p className="text-2xl font-bold">{formatPrice(stats.totalRevenue)}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <Star className="h-8 w-8 text-purple-600" />
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600">Rating</p>
                  <p className="text-2xl font-bold">{stats.averageRating.toFixed(1)}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* User Verification Status */}
        {!session.user.isVerified && (
          <Card className="mb-8 border-yellow-200 bg-yellow-50">
            <CardContent className="p-6">
              <div className="flex items-center">
                <Shield className="h-6 w-6 text-yellow-600" />
                <div className="ml-4">
                  <h3 className="text-lg font-semibold text-yellow-800">
                    Account Verification Required
                  </h3>
                  <p className="text-yellow-700">
                    Your account is pending verification. Some features may be limited until your identity is verified.
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Quick Actions */}
        <div className="mb-8">
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-4">
                <Link href="/properties/new">
                  <Button>
                    <Plus className="h-4 w-4 mr-2" />
                    List New Property
                  </Button>
                </Link>
                <Link href="/search">
                  <Button variant="outline">
                    <Eye className="h-4 w-4 mr-2" />
                    Browse Properties
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Tabs */}
        <div className="mb-6">
          <div className="border-b border-gray-200">
            <nav className="-mb-px flex space-x-8">
              <button
                onClick={() => setActiveTab('properties')}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'properties'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                My Properties ({properties.length})
              </button>
              <button
                onClick={() => setActiveTab('bookings')}
                className={`py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === 'bookings'
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                Bookings ({bookings.length})
              </button>
            </nav>
          </div>
        </div>

        {/* Content */}
        {loading ? (
          <div className="text-center py-8">
            <p>Loading...</p>
          </div>
        ) : activeTab === 'properties' ? (
          <div className="space-y-6">
            {properties.length === 0 ? (
              <Card>
                <CardContent className="p-8 text-center">
                  <Building2 className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No Properties Listed</h3>
                  <p className="text-gray-600 mb-4">
                    Start by listing your first property to connect with potential tenants.
                  </p>
                  <Link href="/properties/new">
                    <Button>
                      <Plus className="h-4 w-4 mr-2" />
                      List Your First Property
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {properties.map((property) => (
                  <Card key={property.id} className="overflow-hidden">
                    <div className="relative h-48 bg-gray-200">
                      {property.images.length > 0 ? (
                        <Image
                          src={property.images[0]}
                          alt={property.title}
                          fill
                          className="object-cover"
                        />
                      ) : (
                        <div className="flex items-center justify-center h-full text-gray-400">
                          <Building2 className="h-12 w-12" />
                        </div>
                      )}
                      <div className="absolute top-2 right-2">
                        <span className={`px-2 py-1 rounded text-xs font-semibold ${
                          property.isAvailable 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-red-100 text-red-800'
                        }`}>
                          {property.isAvailable ? 'Available' : 'Rented'}
                        </span>
                      </div>
                    </div>
                    <CardContent className="p-4">
                      <h3 className="font-semibold text-lg mb-2 line-clamp-1">
                        {property.title}
                      </h3>
                      <p className="text-gray-600 text-sm mb-3 line-clamp-2">
                        {property.description}
                      </p>
                      <div className="flex items-center text-sm text-gray-500 mb-3">
                        <Building2 className="h-4 w-4 mr-1" />
                        {property.city}, {property.state}
                      </div>
                      <div className="flex items-center justify-between mb-4">
                        <span className="text-lg font-bold text-blue-600">
                          {formatPrice(property.price, property.currency)}
                        </span>
                        <div className="text-sm text-gray-500">
                          {property._count.bookings} bookings
                        </div>
                      </div>
                      <div className="flex space-x-2">
                        <Link href={`/properties/${property.id}`} className="flex-1">
                          <Button variant="outline" size="sm" className="w-full">
                            <Eye className="h-4 w-4 mr-1" />
                            View
                          </Button>
                        </Link>
                        <Link href={`/properties/${property.id}/edit`} className="flex-1">
                          <Button variant="outline" size="sm" className="w-full">
                            <Edit className="h-4 w-4 mr-1" />
                            Edit
                          </Button>
                        </Link>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDeleteProperty(property.id)}
                          className="text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        ) : (
          <div className="space-y-6">
            {bookings.length === 0 ? (
              <Card>
                <CardContent className="p-8 text-center">
                  <Calendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No Bookings Yet</h3>
                  <p className="text-gray-600">
                    Bookings for your properties will appear here.
                  </p>
                </CardContent>
              </Card>
            ) : (
              <div className="space-y-4">
                {bookings.map((booking) => (
                  <Card key={booking.id}>
                    <CardContent className="p-6">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center space-x-4 mb-4">
                            <div className="relative w-16 h-16 bg-gray-200 rounded-lg overflow-hidden">
                              {booking.property.images.length > 0 ? (
                                <Image
                                  src={booking.property.images[0]}
                                  alt={booking.property.title}
                                  fill
                                  className="object-cover"
                                />
                              ) : (
                                <div className="flex items-center justify-center h-full text-gray-400">
                                  <Building2 className="h-6 w-6" />
                                </div>
                              )}
                            </div>
                            <div>
                              <h3 className="font-semibold text-lg">
                                {booking.property.title}
                              </h3>
                              <div className="flex items-center text-sm text-gray-500">
                                <User className="h-4 w-4 mr-1" />
                                {booking.tenant.name}
                                {booking.tenant.isVerified && (
                                  <Shield className="h-4 w-4 ml-2 text-green-600" />
                                )}
                              </div>
                            </div>
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                            <div>
                              <p className="text-gray-500">Check-in</p>
                              <p className="font-medium">{formatDate(new Date(booking.startDate))}</p>
                            </div>
                            <div>
                              <p className="text-gray-500">Check-out</p>
                              <p className="font-medium">{formatDate(new Date(booking.endDate))}</p>
                            </div>
                            <div>
                              <p className="text-gray-500">Total</p>
                              <p className="font-medium">{formatPrice(booking.totalPrice)}</p>
                            </div>
                          </div>
                          {booking.message && (
                            <div className="mt-4">
                              <p className="text-gray-500 text-sm">Message:</p>
                              <p className="text-sm">{booking.message}</p>
                            </div>
                          )}
                        </div>
                        <div className="ml-6">
                          <div className="flex items-center space-x-2 mb-4">
                            <span className={`px-2 py-1 rounded text-xs font-semibold ${
                              booking.status === 'confirmed' 
                                ? 'bg-green-100 text-green-800'
                                : booking.status === 'pending'
                                ? 'bg-yellow-100 text-yellow-800'
                                : 'bg-red-100 text-red-800'
                            }`}>
                              {booking.status}
                            </span>
                          </div>
                          {booking.status === 'pending' && (
                            <div className="flex space-x-2">
                              <Button
                                size="sm"
                                onClick={() => handleBookingStatusUpdate(booking.id, 'confirmed')}
                              >
                                Accept
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleBookingStatusUpdate(booking.id, 'cancelled')}
                              >
                                Decline
                              </Button>
                            </div>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
