'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import Link from 'next/link'
import Header from '@/components/layout/Header'
import Footer from '@/components/common/Footer'
import { Building2, Phone, Mail, MapPin, Clock, CreditCard, Star, StarHalf, ChevronLeft } from 'lucide-react'

interface Company {
  id: string
  name: string
  email?: string
  phone?: string
  description?: string
  logo?: string
  address?: string
  cities?: string[] | { name: string }[]
  services?: { name: string; price?: number }[]
  photos?: string[]
  rating?: number
  reviewCount?: number
  workingHours?: { [key: string]: string }
  paymentMethods?: string[]
}

export default function CompanyDetailPage() {
  const params = useParams()
  const router = useRouter()
  const companyId = params?.id as string
  
  const [company, setCompany] = useState<Company | null>(null)
  const [loading, setLoading] = useState(true)
  const [userRating, setUserRating] = useState(0)
  const [hoverRating, setHoverRating] = useState(0)
  const [ratingComment, setRatingComment] = useState('')

  useEffect(() => {
    if (companyId) {
      loadCompanyDetails()
    }
  }, [companyId])

  const normalizeId = (id: string | number | undefined): string => {
    if (!id) return ''
    return String(id).trim().toLowerCase()
  }

  const idsMatch = (id1: string | number | undefined, id2: string | number | undefined): boolean => {
    const str1 = normalizeId(id1)
    const str2 = normalizeId(id2)
    if (str1 === str2) return true
    
    const num1 = Number(id1)
    const num2 = Number(id2)
    if (!isNaN(num1) && !isNaN(num2) && num1 === num2) return true
    
    return false
  }

  const loadCompanyDetails = async () => {
    try {
      const normalizedId = normalizeId(companyId)
      
      // Try localStorage first
      if (typeof window !== 'undefined') {
        const approvedCompaniesCache = JSON.parse(localStorage.getItem('approvedCompaniesCache') || '[]')
        const registeredCompanies = JSON.parse(localStorage.getItem('pastroCompanies') || '[]')
        
        const cachedCompany = approvedCompaniesCache.find((c: Company) => idsMatch(c.id, normalizedId))
        const registeredCompany = registeredCompanies.find((c: Company) => idsMatch(c.id, normalizedId))
        
        if (cachedCompany || registeredCompany) {
          setCompany(cachedCompany || registeredCompany)
          setLoading(false)
          return
        }
      }

      // Try API
      let apiBase = typeof window !== 'undefined' && window.location.protocol === 'file:' 
        ? 'http://localhost:3000' 
        : ''

      if (!apiBase && typeof window !== 'undefined') {
        apiBase = window.location.origin
      }

      if (apiBase) {
        try {
          const response = await fetch(`${apiBase}/api/companies`, {
            method: 'GET',
            mode: 'cors',
            credentials: 'omit'
          })

          if (response.ok) {
            const data = await response.json()
            const foundCompany = (data.companies || []).find((c: Company) => idsMatch(c.id, normalizedId))
            
            if (foundCompany) {
              setCompany(foundCompany)
              
              // Cache it
              if (typeof window !== 'undefined') {
                const currentCache = JSON.parse(localStorage.getItem('approvedCompaniesCache') || '[]')
                const exists = currentCache.some((c: Company) => idsMatch(c.id, normalizedId))
                if (!exists) {
                  currentCache.push(foundCompany)
                  localStorage.setItem('approvedCompaniesCache', JSON.stringify(currentCache))
                }
              }
              
              setLoading(false)
              return
            }
          }
        } catch (error) {
          console.warn('API fetch failed:', error)
        }
      }

      // Not found
      setCompany(null)
    } catch (error) {
      console.error('Error loading company details:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCall = () => {
    if (company?.phone) {
      window.location.href = `tel:${company.phone}`
    }
  }

  const handleEmail = () => {
    if (company?.email) {
      window.location.href = `mailto:${company.email}`
    }
  }

  const handleRatingSubmit = () => {
    if (userRating === 0) {
      alert('Ju lutemi zgjidhni një vlerësim')
      return
    }

    // Save rating to localStorage (can be sent to API later)
    if (typeof window !== 'undefined' && company) {
      const ratings = JSON.parse(localStorage.getItem('companyRatings') || '{}')
      if (!ratings[company.id]) {
        ratings[company.id] = []
      }
      ratings[company.id].push({
        rating: userRating,
        comment: ratingComment,
        date: new Date().toISOString()
      })
      localStorage.setItem('companyRatings', JSON.stringify(ratings))
      
      alert('Vlerësimi u dërgua me sukses!')
      setUserRating(0)
      setRatingComment('')
      loadCompanyDetails() // Reload to show updated rating
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50">
        <Header />
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Duke ngarkuar detajet...</p>
          </div>
        </div>
        <Footer />
      </div>
    )
  }

  if (!company) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50">
        <Header />
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <Building2 className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Kompania nuk u gjet</h2>
            <p className="text-gray-600 mb-4">Kompania që po kërkoni nuk ekziston ose është hequr.</p>
            <Link href="/" className="text-blue-600 hover:underline">
              ← Kthehu në Kryefaqe
            </Link>
          </div>
        </div>
        <Footer />
      </div>
    )
  }

  const averageRating = company.rating || 0
  const reviewCount = company.reviewCount || 0

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50">
      <Header />

      {/* Back Button */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8">
        <button
          onClick={() => router.back()}
          className="flex items-center text-gray-600 hover:text-gray-900 mb-4"
        >
          <ChevronLeft className="w-5 h-5 mr-1" />
          Kthehu
        </button>
      </div>

      {/* Company Header */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-8">
        <div className="bg-white rounded-xl shadow-lg p-6 md:p-8">
          <div className="flex flex-col md:flex-row gap-6">
            <div className="flex-shrink-0">
              {company.logo ? (
                <img
                  src={company.logo}
                  alt={company.name}
                  className="w-24 h-24 md:w-32 md:h-32 rounded-full object-cover border-4 border-blue-100"
                />
              ) : (
                <div className="w-24 h-24 md:w-32 md:h-32 rounded-full bg-blue-100 flex items-center justify-center">
                  <Building2 className="w-12 h-12 md:w-16 md:h-16 text-blue-600" />
                </div>
              )}
            </div>
            
            <div className="flex-1">
              <h1 className="text-2xl md:text-4xl font-bold text-gray-900 mb-4">
                {company.name}
              </h1>
              
              <div className="flex flex-wrap gap-4 mb-4">
                {company.phone && (
                  <button
                    onClick={handleCall}
                    className="flex items-center text-blue-600 hover:text-blue-700"
                  >
                    <Phone className="w-5 h-5 mr-2" />
                    <span>{company.phone}</span>
                  </button>
                )}
                
                {company.email && (
                  <button
                    onClick={handleEmail}
                    className="flex items-center text-blue-600 hover:text-blue-700"
                  >
                    <Mail className="w-5 h-5 mr-2" />
                    <span>{company.email}</span>
                  </button>
                )}
                
                {company.address && (
                  <div className="flex items-center text-gray-600">
                    <MapPin className="w-5 h-5 mr-2" />
                    <span>{company.address}</span>
                  </div>
                )}
              </div>
              
              {company.description && (
                <p className="text-gray-600 text-sm md:text-lg mt-4">
                  {company.description}
                </p>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Company Details Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Services */}
          {company.services && company.services.length > 0 && (
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-4">Shërbimet</h3>
              <div className="space-y-2">
                {company.services.map((service, index) => (
                  <div
                    key={index}
                    className="p-3 bg-gray-50 rounded-lg border border-gray-200"
                  >
                    <div className="font-medium text-gray-900">
                      {typeof service === 'string' ? service : service.name}
                    </div>
                    {typeof service === 'object' && service.price && (
                      <div className="text-sm text-gray-600 mt-1">
                        Çmimi: {service.price}€
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Cities */}
          {company.cities && company.cities.length > 0 && (
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-4">Qytetet</h3>
              <div className="flex flex-wrap gap-2">
                {company.cities.map((city, index) => (
                  <span
                    key={index}
                    className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm"
                  >
                    {typeof city === 'string' ? city : city.name}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Rating */}
          <div className="bg-white rounded-xl shadow-lg p-6">
            <h3 className="text-xl font-bold text-gray-900 mb-4">Vlerësimi</h3>
            <div className="text-center mb-4">
              <div className="text-4xl font-bold text-gray-900 mb-2">
                {averageRating.toFixed(1)}
              </div>
              <div className="flex justify-center gap-1 mb-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    className={`w-6 h-6 ${
                      star <= averageRating
                        ? 'fill-yellow-400 text-yellow-400'
                        : 'text-gray-300'
                    }`}
                  />
                ))}
              </div>
              <p className="text-sm text-gray-600">
                {reviewCount} {reviewCount === 1 ? 'vlerësim' : 'vlerësime'}
              </p>
            </div>

            {/* User Rating Form */}
            <div className="border-t pt-4 mt-4">
              <h4 className="text-sm font-medium text-gray-900 mb-2">Jepni vlerësimin tuaj</h4>
              <div className="flex gap-1 mb-2" id="userRating">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setUserRating(star)}
                    onMouseEnter={() => setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(0)}
                    className="star"
                  >
                    <Star
                      className={`w-6 h-6 ${
                        star <= (hoverRating || userRating)
                          ? 'fill-yellow-400 text-yellow-400'
                          : 'text-gray-300'
                      }`}
                    />
                  </button>
                ))}
              </div>
              <textarea
                value={ratingComment}
                onChange={(e) => setRatingComment(e.target.value)}
                placeholder="Shkruani komentin tuaj..."
                className="w-full px-3 py-2 border border-gray-300 rounded-lg mb-2 text-sm"
                rows={3}
              />
              <button
                onClick={handleRatingSubmit}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition-colors"
              >
                Dërgo Vlerësimin
              </button>
            </div>
          </div>

          {/* Photos */}
          {company.photos && company.photos.length > 0 && (
            <div className="bg-white rounded-xl shadow-lg p-6">
              <h3 className="text-xl font-bold text-gray-900 mb-4">Foto</h3>
              <div className="grid grid-cols-2 gap-4">
                {company.photos.map((photo, index) => (
                  <div key={index} className="photo-item">
                    <img
                      src={photo}
                      alt={`${company.name} - Foto ${index + 1}`}
                      className="w-full h-32 object-cover rounded-lg"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  )
}


