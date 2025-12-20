'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Phone, Mail, MapPin, Building2 } from 'lucide-react'

interface Company {
  id: string
  name: string
  email?: string
  phone?: string
  description?: string
  logo?: string
  cities?: string[] | { name: string }[]
  services?: { name: string; price?: number }[]
  rating?: number
  reviewCount?: number
}

interface CompanyCardProps {
  company: Company
  onViewDetails?: (companyId: string) => void
}

export default function CompanyCard({ company, onViewDetails }: CompanyCardProps) {
  const router = useRouter()
  const [imageError, setImageError] = useState(false)

  const handleViewDetails = () => {
    if (onViewDetails) {
      onViewDetails(company.id)
    } else {
      router.push(`/company/${company.id}`)
    }
  }

  const getCityNames = () => {
    if (!company.cities) return 'N/A'
    if (Array.isArray(company.cities)) {
      return company.cities.map(c => typeof c === 'string' ? c : c.name).join(', ')
    }
    return 'N/A'
  }

  const getInitials = () => {
    return company.name
      .split(' ')
      .map(word => word[0])
      .join('')
      .toUpperCase()
      .slice(0, 2)
  }

  return (
    <div
      onClick={handleViewDetails}
      className="bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-all cursor-pointer card-hover h-full flex flex-col"
    >
      {/* Logo and Name */}
      <div className="flex items-center mb-4">
        {company.logo && !imageError ? (
          <img
            src={company.logo}
            alt={company.name}
            className="h-12 w-12 rounded-lg object-cover"
            onError={() => setImageError(true)}
          />
        ) : (
          <div className="h-12 w-12 bg-blue-100 rounded-lg flex items-center justify-center">
            <span className="text-blue-600 font-bold text-lg">{getInitials()}</span>
          </div>
        )}
        <div className="ml-4 flex-1">
          <h4 className="text-lg font-semibold text-gray-900">{company.name}</h4>
          <div className="flex items-center text-sm text-gray-500 mt-1">
            <MapPin className="h-4 w-4 mr-1" />
            <span>{getCityNames()}</span>
          </div>
        </div>
      </div>

      {/* Description */}
      <div className="mb-4 min-h-[3rem]">
        {company.description ? (
          <p className="text-gray-600 line-clamp-2 text-sm">{company.description}</p>
        ) : (
          <p className="text-gray-400 text-sm italic">Nuk ka përshkrim të disponueshëm</p>
        )}
      </div>

      {/* Services */}
      <div className="mb-4 min-h-[4rem]">
        {company.services && company.services.length > 0 ? (
          <>
            <h5 className="text-sm font-medium text-gray-900 mb-2">Shërbimet:</h5>
            <div className="space-y-1">
              {company.services.slice(0, 3).map((service, index) => (
                <div key={index} className="flex justify-between text-sm">
                  <span className="text-gray-600">{service.name}</span>
                  {service.price && (
                    <span className="font-medium text-green-600">€{service.price}</span>
                  )}
                </div>
              ))}
              {company.services.length > 3 && (
                <p className="text-xs text-gray-500">+{company.services.length - 3} shërbime të tjera</p>
              )}
            </div>
          </>
        ) : (
          <p className="text-gray-400 text-xs italic">Nuk ka shërbime të listuara</p>
        )}
      </div>

      {/* Rating */}
      {company.rating && (
        <div className="mb-4 flex items-center min-h-[1.5rem]">
          <div className="flex items-center">
            {[...Array(5)].map((_, i) => (
              <span
                key={i}
                className={`text-yellow-400 ${i < Math.floor(company.rating || 0) ? 'fill-current' : ''}`}
              >
                ★
              </span>
            ))}
          </div>
          {company.reviewCount && (
            <span className="ml-2 text-sm text-gray-500">({company.reviewCount})</span>
          )}
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex space-x-2 mt-auto pt-4">
        {company.phone && (
          <a
            href={`tel:${company.phone}`}
            onClick={(e) => e.stopPropagation()}
            className="flex-1 bg-blue-600 text-white text-center py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors flex items-center justify-center"
          >
            <Phone className="h-4 w-4 mr-2" />
            Telefono
          </a>
        )}
        {company.email && (
          <button
            onClick={(e) => {
              e.stopPropagation()
              window.location.href = `mailto:${company.email}`
            }}
            className="flex-1 border border-gray-300 text-gray-700 py-2 px-4 rounded-lg hover:bg-gray-50 transition-colors flex items-center justify-center"
          >
            <Mail className="h-4 w-4 mr-2" />
            Email
          </button>
        )}
      </div>
    </div>
  )
}

