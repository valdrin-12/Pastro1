/**
 * Shared type definitions for Pastro.com
 */

// User types
export interface User {
  id: string
  email: string
  firstName?: string
  lastName?: string
  fullName?: string
  role: UserRole
  companyName?: string
  activeProfile?: ActiveProfile
  createdAt?: string
  updatedAt?: string
}

export type UserRole = 'ADMIN' | 'COMPANY' | 'USER'
export type ActiveProfile = 'PERSONAL' | 'COMPANY'

// Company types
export interface Company {
  id: string
  name: string
  email?: string
  phone?: string
  description?: string
  logo?: string
  status?: CompanyStatus
  isActive?: boolean
  cities?: (string | { name: string; id?: string })[]
  services?: CompanyService[]
  rating?: number
  reviewCount?: number
  createdAt?: string
  updatedAt?: string
}

export type CompanyStatus = 'PENDING' | 'APPROVED' | 'REJECTED'

export interface CompanyService {
  id?: string
  name: string
  price?: number
}

// City and Service types
export interface City {
  id: string
  name: string
}

export interface Service {
  id: string
  name: string
  categoryId?: string
  description?: string
}

export interface ServiceCategory {
  id: string
  name: string
  icon?: string
  color?: string
  link?: string
  description?: string
  order?: number
}

// Service Request types
export interface ServiceRequest {
  id: string
  userId?: string
  companyId: string
  serviceType: ServiceRequestType
  status: RequestStatus
  preferredDate?: string
  preferredTime?: string
  address: string
  city: string
  numberOfRooms?: number
  serviceDetails?: string
  specialNotes?: string
  clientName: string
  clientEmail: string
  clientPhone: string
  estimatedPrice?: number
  finalPrice?: number
  paymentMethod?: string
  paid?: boolean
  companyNotes?: string
  clientRating?: number
  clientReview?: string
  createdAt?: string
  updatedAt?: string
  acceptedAt?: string
  completedAt?: string
  // Relations
  user?: User
  company?: Company
  // Local storage flag
  fromLocalStorage?: boolean
}

export type ServiceRequestType = 'ONE_TIME' | 'RECURRING'
export type RequestStatus = 'PENDING' | 'ACCEPTED' | 'REJECTED' | 'IN_PROGRESS' | 'COMPLETED' | 'CANCELLED'

// Transaction types
export interface Transaction {
  id: string
  companyId: string
  type: TransactionType
  amount: number
  description: string
  date: string
  createdAt?: string
}

export type TransactionType = 'INCOME' | 'EXPENSE'

// Subscription types
export interface Subscription {
  id: string
  companyId: string
  plan: SubscriptionPlan
  amount: number
  status: SubscriptionStatus
  startDate: string
  expiresAt: string
  paymentMethod?: string
  cardLast4?: string
  createdAt?: string
  updatedAt?: string
}

export type SubscriptionPlan = 'MONTHLY' | 'YEARLY'
export type SubscriptionStatus = 'ACTIVE' | 'EXPIRED' | 'CANCELLED'

// API Response types
export interface ApiResponse<T = unknown> {
  success: boolean
  message?: string
  error?: string
  details?: unknown
  data?: T
}

export interface CompaniesApiResponse extends ApiResponse {
  companies: Company[]
  stats?: {
    pending: number
    approved: number
    rejected: number
  }
}

export interface CitiesApiResponse extends ApiResponse {
  cities: City[]
}

export interface ServicesApiResponse extends ApiResponse {
  services: Service[]
}

export interface ServiceRequestsApiResponse extends ApiResponse {
  requests: ServiceRequest[]
}

// Form Data types
export interface LoginFormData {
  email: string
  password: string
}

export interface SignupFormData {
  firstName: string
  lastName: string
  email: string
  password: string
  confirmPassword: string
}

export interface CompanyRegistrationFormData {
  providerType: 'company' | 'individual' | null
  email: string
  password: string
  confirmPassword: string
  companyName: string
  phone: string
  description: string
  cities: string[]
  services: { name: string; price: number; id?: string }[]
  photos?: File[]
}

export interface ServiceRequestFormData {
  companyId: string
  serviceType: ServiceRequestType
  preferredDate?: string
  preferredTime?: string
  address: string
  city: string
  numberOfRooms?: number
  serviceDetails?: string
  specialNotes?: string
  clientName: string
  clientEmail: string
  clientPhone: string
}


