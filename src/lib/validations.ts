import { z } from 'zod'

export const signUpSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Invalid email address'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  governmentId: z.string().min(5, 'Government ID must be at least 5 characters'),
  governmentIdType: z.enum(['passport', 'drivers_license', 'national_id'], {
    required_error: 'Please select a government ID type',
  }),
})

export const signInSchema = z.object({
  email: z.string().email('Invalid email address'),
  password: z.string().min(1, 'Password is required'),
})

export const propertySchema = z.object({
  title: z.string().min(5, 'Title must be at least 5 characters'),
  description: z.string().min(20, 'Description must be at least 20 characters'),
  address: z.string().min(5, 'Address must be at least 5 characters'),
  city: z.string().min(2, 'City must be at least 2 characters'),
  state: z.string().min(2, 'State must be at least 2 characters'),
  zipCode: z.string().min(3, 'Zip code must be at least 3 characters'),
  country: z.string().min(2, 'Country must be at least 2 characters'),
  price: z.number().positive('Price must be positive'),
  currency: z.string().default('USD'),
  propertyType: z.enum(['apartment', 'house', 'condo', 'studio', 'room']),
  bedrooms: z.number().int().min(0, 'Bedrooms cannot be negative'),
  bathrooms: z.number().min(0, 'Bathrooms cannot be negative'),
  area: z.number().positive().optional(),
  furnished: z.boolean().default(false),
  petFriendly: z.boolean().default(false),
  parking: z.boolean().default(false),
  wifi: z.boolean().default(false),
  airConditioning: z.boolean().default(false),
  heating: z.boolean().default(false),
  laundry: z.boolean().default(false),
  gym: z.boolean().default(false),
  pool: z.boolean().default(false),
  balcony: z.boolean().default(false),
  garden: z.boolean().default(false),
  images: z.array(z.string()).default([]),
  availableFrom: z.date().optional(),
  availableTo: z.date().optional(),
})

export const bookingSchema = z.object({
  propertyId: z.string().min(1, 'Property ID is required'),
  startDate: z.date(),
  endDate: z.date(),
  message: z.string().optional(),
}).refine((data) => data.endDate > data.startDate, {
  message: "End date must be after start date",
  path: ["endDate"],
})

export const reviewSchema = z.object({
  propertyId: z.string().min(1, 'Property ID is required'),
  rating: z.number().int().min(1).max(5),
  comment: z.string().optional(),
})

export const searchSchema = z.object({
  query: z.string().optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  country: z.string().optional(),
  minPrice: z.number().positive().optional(),
  maxPrice: z.number().positive().optional(),
  propertyType: z.enum(['apartment', 'house', 'condo', 'studio', 'room']).optional(),
  minBedrooms: z.number().int().min(0).optional(),
  maxBedrooms: z.number().int().min(0).optional(),
  minBathrooms: z.number().min(0).optional(),
  maxBathrooms: z.number().min(0).optional(),
  furnished: z.boolean().optional(),
  petFriendly: z.boolean().optional(),
  parking: z.boolean().optional(),
  wifi: z.boolean().optional(),
  airConditioning: z.boolean().optional(),
  heating: z.boolean().optional(),
  laundry: z.boolean().optional(),
  gym: z.boolean().optional(),
  pool: z.boolean().optional(),
  balcony: z.boolean().optional(),
  garden: z.boolean().optional(),
  availableFrom: z.date().optional(),
  availableTo: z.date().optional(),
  sortBy: z.enum(['price_asc', 'price_desc', 'created_at_desc', 'rating_desc']).optional(),
  page: z.number().int().positive().default(1),
  limit: z.number().int().positive().max(50).default(12),
})

export type SignUpInput = z.infer<typeof signUpSchema>
export type SignInInput = z.infer<typeof signInSchema>
export type PropertyInput = z.infer<typeof propertySchema>
export type BookingInput = z.infer<typeof bookingSchema>
export type ReviewInput = z.infer<typeof reviewSchema>
export type SearchInput = z.infer<typeof searchSchema>
