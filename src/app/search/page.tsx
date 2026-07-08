'use client'

import { Suspense, useState, useEffect } from 'react'
import { useSearchParams } from 'next/navigation'
import { Navigation } from '@/components/navigation'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Search, MapPin, Bed, Bath, Car, Wifi, Star, Filter } from 'lucide-react'
import Link from 'next/link'
import { formatPrice } from '@/lib/utils'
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
  area?: number
  images: string[]
  furnished: boolean
  petFriendly: boolean
  parking: boolean
  wifi: boolean
  airConditioning: boolean
  heating: boolean
  laundry: boolean
  gym: boolean
  pool: boolean
  balcony: boolean
  garden: boolean
  averageRating: number
  reviewCount: number
  owner: {
    id: string
    name: string
    isVerified: boolean
  }
  createdAt: string
}

interface SearchFilters {
  query: string
  city: string
  state: string
  country: string
  minPrice: string
  maxPrice: string
  propertyType: string
  minBedrooms: string
  maxBedrooms: string
  minBathrooms: string
  maxBathrooms: string
  furnished: boolean
  petFriendly: boolean
  parking: boolean
  wifi: boolean
  airConditioning: boolean
  heating: boolean
  laundry: boolean
  gym: boolean
  pool: boolean
  balcony: boolean
  garden: boolean
  sortBy: string
}

function SearchContent() {
  const searchParams = useSearchParams()
  const [properties, setProperties] = useState<Property[]>([])
  const [loading, setLoading] = useState(true)
  const [showFilters, setShowFilters] = useState(false)
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 12,
    total: 0,
    totalPages: 0,
  })

  const [filters, setFilters] = useState<SearchFilters>({
    query: searchParams.get('q') || '',
    city: searchParams.get('city') || '',
    state: searchParams.get('state') || '',
    country: searchParams.get('country') || '',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
    propertyType: searchParams.get('propertyType') || '',
    minBedrooms: searchParams.get('minBedrooms') || '',
    maxBedrooms: searchParams.get('maxBedrooms') || '',
    minBathrooms: searchParams.get('minBathrooms') || '',
    maxBathrooms: searchParams.get('maxBathrooms') || '',
    furnished: searchParams.get('furnished') === 'true',
    petFriendly: searchParams.get('petFriendly') === 'true',
    parking: searchParams.get('parking') === 'true',
    wifi: searchParams.get('wifi') === 'true',
    airConditioning: searchParams.get('airConditioning') === 'true',
    heating: searchParams.get('heating') === 'true',
    laundry: searchParams.get('laundry') === 'true',
    gym: searchParams.get('gym') === 'true',
    pool: searchParams.get('pool') === 'true',
    balcony: searchParams.get('balcony') === 'true',
    garden: searchParams.get('garden') === 'true',
    sortBy: searchParams.get('sortBy') || 'created_at_desc',
  })

  const fetchProperties = async (page = 1) => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      
      // Add all non-empty filters to params
      Object.entries(filters).forEach(([key, value]) => {
        if (value !== '' && value !== false) {
          params.append(key, value.toString())
        }
      })
      
      params.append('page', page.toString())
      params.append('limit', pagination.limit.toString())

      const response = await fetch(`/api/properties?${params.toString()}`)
      const data = await response.json()

      if (response.ok) {
        setProperties(data.properties)
        setPagination(data.pagination)
      }
    } catch (error) {
      console.error('Error fetching properties:', error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchProperties()
  }, [filters])

  const handleFilterChange = (key: keyof SearchFilters, value: any) => {
    setFilters(prev => ({
      ...prev,
      [key]: value,
    }))
  }

  const clearFilters = () => {
    setFilters({
      query: '',
      city: '',
      state: '',
      country: '',
      minPrice: '',
      maxPrice: '',
      propertyType: '',
      minBedrooms: '',
      maxBedrooms: '',
      minBathrooms: '',
      maxBathrooms: '',
      furnished: false,
      petFriendly: false,
      parking: false,
      wifi: false,
      airConditioning: false,
      heating: false,
      laundry: false,
      gym: false,
      pool: false,
      balcony: false,
      garden: false,
      sortBy: 'created_at_desc',
    })
  }

  const getAmenityIcon = (amenity: string) => {
    switch (amenity) {
      case 'wifi': return <Wifi className="h-4 w-4" />
      case 'parking': return <Car className="h-4 w-4" />
      default: return null
    }
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Navigation />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex flex-col lg:flex-row gap-8">
          {/* Filters Sidebar */}
          <div className="lg:w-80">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">Filters</CardTitle>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowFilters(!showFilters)}
                    className="lg:hidden"
                  >
                    <Filter className="h-4 w-4" />
                  </Button>
                </div>
              </CardHeader>
              <CardContent className={`space-y-4 ${showFilters ? 'block' : 'hidden lg:block'}`}>
                {/* Search Query */}
                <div>
                  <Label htmlFor="query">Search</Label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                    <Input
                      id="query"
                      placeholder="Search properties..."
                      value={filters.query}
                      onChange={(e) => handleFilterChange('query', e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>

                {/* Location */}
                <div>
                  <Label>Location</Label>
                  <div className="space-y-2">
                    <Input
                      placeholder="City"
                      value={filters.city}
                      onChange={(e) => handleFilterChange('city', e.target.value)}
                    />
                    <Input
                      placeholder="State/Province"
                      value={filters.state}
                      onChange={(e) => handleFilterChange('state', e.target.value)}
                    />
                    <Input
                      placeholder="Country"
                      value={filters.country}
                      onChange={(e) => handleFilterChange('country', e.target.value)}
                    />
                  </div>
                </div>

                {/* Price Range */}
                <div>
                  <Label>Price Range</Label>
                  <div className="grid grid-cols-2 gap-2">
                    <Input
                      placeholder="Min Price"
                      type="number"
                      value={filters.minPrice}
                      onChange={(e) => handleFilterChange('minPrice', e.target.value)}
                    />
                    <Input
                      placeholder="Max Price"
                      type="number"
                      value={filters.maxPrice}
                      onChange={(e) => handleFilterChange('maxPrice', e.target.value)}
                    />
                  </div>
                </div>

                {/* Property Type */}
                <div>
                  <Label>Property Type</Label>
                  <Select value={filters.propertyType} onValueChange={(value) => handleFilterChange('propertyType', value)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Any type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="">Any type</SelectItem>
                      <SelectItem value="apartment">Apartment</SelectItem>
                      <SelectItem value="house">House</SelectItem>
                      <SelectItem value="condo">Condo</SelectItem>
                      <SelectItem value="studio">Studio</SelectItem>
                      <SelectItem value="room">Room</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {/* Bedrooms */}
                <div>
                  <Label>Bedrooms</Label>
                  <div className="grid grid-cols-2 gap-2">
                    <Select value={filters.minBedrooms} onValueChange={(value) => handleFilterChange('minBedrooms', value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Min" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="">Any</SelectItem>
                        <SelectItem value="0">0</SelectItem>
                        <SelectItem value="1">1</SelectItem>
                        <SelectItem value="2">2</SelectItem>
                        <SelectItem value="3">3</SelectItem>
                        <SelectItem value="4">4+</SelectItem>
                      </SelectContent>
                    </Select>
                    <Select value={filters.maxBedrooms} onValueChange={(value) => handleFilterChange('maxBedrooms', value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Max" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="">Any</SelectItem>
                        <SelectItem value="1">1</SelectItem>
                        <SelectItem value="2">2</SelectItem>
                        <SelectItem value="3">3</SelectItem>
                        <SelectItem value="4">4</SelectItem>
                        <SelectItem value="5">5+</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* Bathrooms */}
                <div>
                  <Label>Bathrooms</Label>
                  <div className="grid grid-cols-2 gap-2">
                    <Select value={filters.minBathrooms} onValueChange={(value) => handleFilterChange('minBathrooms', value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Min" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="">Any</SelectItem>
                        <SelectItem value="1">1</SelectItem>
                        <SelectItem value="1.5">1.5</SelectItem>
                        <SelectItem value="2">2</SelectItem>
                        <SelectItem value="2.5">2.5</SelectItem>
                        <SelectItem value="3">3+</SelectItem>
                      </SelectContent>
                    </Select>
                    <Select value={filters.maxBathrooms} onValueChange={(value) => handleFilterChange('maxBathrooms', value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Max" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="">Any</SelectItem>
                        <SelectItem value="1">1</SelectItem>
                        <SelectItem value="1.5">1.5</SelectItem>
                        <SelectItem value="2">2</SelectItem>
                        <SelectItem value="2.5">2.5</SelectItem>
                        <SelectItem value="3">3</SelectItem>
                        <SelectItem value="4">4+</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                {/* Amenities */}
                <div>
                  <Label>Amenities</Label>
                  <div className="space-y-2">
                    {[
                      'furnished', 'petFriendly', 'parking', 'wifi', 
                      'airConditioning', 'heating', 'laundry', 'gym', 
                      'pool', 'balcony', 'garden'
                    ].map((amenity) => (
                      <div key={amenity} className="flex items-center space-x-2">
                        <input
                          type="checkbox"
                          id={amenity}
                          checked={filters[amenity as keyof SearchFilters] as boolean}
                          onChange={(e) => handleFilterChange(amenity as keyof SearchFilters, e.target.checked)}
                          className="rounded border-gray-300"
                        />
                        <Label htmlFor={amenity} className="text-sm capitalize">
                          {amenity.replace(/([A-Z])/g, ' $1').trim()}
                        </Label>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Sort By */}
                <div>
                  <Label>Sort By</Label>
                  <Select value={filters.sortBy} onValueChange={(value) => handleFilterChange('sortBy', value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="created_at_desc">Newest First</SelectItem>
                      <SelectItem value="price_asc">Price: Low to High</SelectItem>
                      <SelectItem value="price_desc">Price: High to Low</SelectItem>
                      <SelectItem value="rating_desc">Highest Rated</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <Button variant="outline" onClick={clearFilters} className="w-full">
                  Clear Filters
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Results */}
          <div className="flex-1">
            <div className="mb-6">
              <h1 className="text-2xl font-bold text-gray-900">
                {pagination.total} Properties Found
              </h1>
              <p className="text-gray-600">
                {filters.query && `Search results for "${filters.query}"`}
              </p>
            </div>

            {loading ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {[...Array(6)].map((_, i) => (
                  <Card key={i} className="animate-pulse">
                    <div className="h-48 bg-gray-200 rounded-t-lg"></div>
                    <CardContent className="p-4">
                      <div className="h-4 bg-gray-200 rounded mb-2"></div>
                      <div className="h-3 bg-gray-200 rounded mb-4"></div>
                      <div className="h-6 bg-gray-200 rounded"></div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : properties.length === 0 ? (
              <Card>
                <CardContent className="p-8 text-center">
                  <p className="text-gray-500">No properties found matching your criteria.</p>
                  <Button variant="outline" onClick={clearFilters} className="mt-4">
                    Clear Filters
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {properties.map((property) => (
                    <Card key={property.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                      <Link href={`/properties/${property.id}`}>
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
                              <MapPin className="h-12 w-12" />
                            </div>
                          )}
                          <div className="absolute top-2 right-2 bg-white px-2 py-1 rounded text-sm font-semibold">
                            {formatPrice(property.price, property.currency)}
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
                            <MapPin className="h-4 w-4 mr-1" />
                            {property.city}, {property.state}
                          </div>
                          <div className="flex items-center space-x-4 text-sm text-gray-500 mb-3">
                            <div className="flex items-center">
                              <Bed className="h-4 w-4 mr-1" />
                              {property.bedrooms}
                            </div>
                            <div className="flex items-center">
                              <Bath className="h-4 w-4 mr-1" />
                              {property.bathrooms}
                            </div>
                            {property.area && (
                              <div>{property.area} sq ft</div>
                            )}
                          </div>
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-1">
                              {property.averageRating > 0 && (
                                <>
                                  <Star className="h-4 w-4 text-yellow-400 fill-current" />
                                  <span className="text-sm font-medium">
                                    {property.averageRating}
                                  </span>
                                  <span className="text-sm text-gray-500">
                                    ({property.reviewCount})
                                  </span>
                                </>
                              )}
                            </div>
                            <div className="flex items-center space-x-1">
                              {property.owner.isVerified && (
                                <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded">
                                  Verified
                                </span>
                              )}
                            </div>
                          </div>
                        </CardContent>
                      </Link>
                    </Card>
                  ))}
                </div>

                {/* Pagination */}
                {pagination.totalPages > 1 && (
                  <div className="flex justify-center mt-8">
                    <div className="flex space-x-2">
                      <Button
                        variant="outline"
                        disabled={pagination.page === 1}
                        onClick={() => fetchProperties(pagination.page - 1)}
                      >
                        Previous
                      </Button>
                      {[...Array(pagination.totalPages)].map((_, i) => (
                        <Button
                          key={i + 1}
                          variant={pagination.page === i + 1 ? "default" : "outline"}
                          onClick={() => fetchProperties(i + 1)}
                        >
                          {i + 1}
                        </Button>
                      ))}
                      <Button
                        variant="outline"
                        disabled={pagination.page === pagination.totalPages}
                        onClick={() => fetchProperties(pagination.page + 1)}
                      >
                        Next
                      </Button>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default function SearchPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-gray-50"><Navigation /></div>}>
      <SearchContent />
    </Suspense>
  )
}
