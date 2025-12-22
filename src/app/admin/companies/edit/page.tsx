'use client'

import { useState, useEffect, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import Link from 'next/link'
import Header from '@/components/layout/Header'
import Footer from '@/components/common/Footer'
import { Building2, Phone, MapPin, Sparkles, Save, ChevronLeft } from 'lucide-react'

interface Company {
  id: string
  name: string
  email?: string
  phone?: string
  description?: string
  cities?: string[] | { name: string }[]
  services?: any[]
}

function EditCompanyContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const companyId = searchParams.get('id')

  const [company, setCompany] = useState<Company | null>(null)
  const [formData, setFormData] = useState({
    phone: '',
    description: '',
    cities: [] as string[],
    services: [] as any[]
  })
  const [availableCities, setAvailableCities] = useState<any[]>([])
  const [availableServices, setAvailableServices] = useState<any[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (companyId) {
      loadCompanyData()
      loadCitiesAndServices()
    }
  }, [companyId])

  const loadCompanyData = async () => {
    try {
      // Try to get from URL param (admin) or currentUser (company)
      if (typeof window !== 'undefined') {
        const currentUser = localStorage.getItem('currentUser')
        let targetCompanyId = companyId

        if (!targetCompanyId && currentUser) {
          try {
            const user = JSON.parse(currentUser)
            if (user.companyName || user.company) {
              // Find company by user's company name or ID
              const companies = JSON.parse(localStorage.getItem('pastroCompanies') || '[]')
              const userCompany = companies.find((c: Company) => 
                c.name === user.companyName || c.id === user.company || c.email === user.email
              )
              if (userCompany) {
                targetCompanyId = userCompany.id
              }
            }
          } catch (e) {
            console.error('Error parsing currentUser:', e)
          }
        }

        // Load from localStorage
        const companies = JSON.parse(localStorage.getItem('pastroCompanies') || '[]')
        const foundCompany = companies.find((c: Company) => c.id === targetCompanyId)

        if (foundCompany) {
          setCompany(foundCompany)
          setFormData({
            phone: foundCompany.phone || '',
            description: foundCompany.description || '',
            cities: Array.isArray(foundCompany.cities) 
              ? foundCompany.cities.map((c: any) => typeof c === 'string' ? c : c.name)
              : [],
            services: foundCompany.services || []
          })
          setLoading(false)
          return
        }

        // Try API
        let apiBase = window.location.protocol === 'file:' 
          ? 'http://localhost:3000' 
          : window.location.origin

        if (apiBase) {
          try {
            const response = await fetch(`${apiBase}/api/company/profile?id=${targetCompanyId}`, {
              method: 'GET',
              mode: 'cors',
              credentials: 'omit'
            })

            if (response.ok) {
              const data = await response.json()
              setCompany(data.company)
              setFormData({
                phone: data.company.phone || '',
                description: data.company.description || '',
                cities: data.company.cities?.map((c: any) => c.name || c) || [],
                services: data.company.services || []
              })
              setLoading(false)
              return
            }
          } catch (error) {
            console.warn('API fetch failed:', error)
          }
        }
      }

      setError('Kompania nuk u gjet')
    } catch (error) {
      console.error('Error loading company:', error)
      setError('Ndodhi një gabim gjatë ngarkimit të të dhënave')
    } finally {
      setLoading(false)
    }
  }

  const loadCitiesAndServices = async () => {
    try {
      let apiBase = typeof window !== 'undefined' && window.location.protocol === 'file:' 
        ? 'http://localhost:3000' 
        : ''

      if (!apiBase && typeof window !== 'undefined') {
        apiBase = window.location.origin
      }

      if (apiBase) {
        try {
          const [citiesRes, servicesRes] = await Promise.all([
            fetch(`${apiBase}/api/cities`, { mode: 'cors', credentials: 'omit' }),
            fetch(`${apiBase}/api/services`, { mode: 'cors', credentials: 'omit' })
          ])

          if (citiesRes.ok) {
            const citiesData = await citiesRes.json()
            setAvailableCities(citiesData.cities || [])
          }

          if (servicesRes.ok) {
            const servicesData = await servicesRes.json()
            setAvailableServices(servicesData.services || [])
          }
        } catch (error) {
          console.warn('API fetch failed:', error)
        }
      }
    } catch (error) {
      console.error('Error loading cities and services:', error)
    }
  }

  const handleCityToggle = (cityName: string) => {
    setFormData(prev => ({
      ...prev,
      cities: prev.cities.includes(cityName)
        ? prev.cities.filter(c => c !== cityName)
        : [...prev.cities, cityName]
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setError('')

    try {
      let apiBase = typeof window !== 'undefined' && window.location.protocol === 'file:' 
        ? 'http://localhost:3000' 
        : ''

      if (!apiBase && typeof window !== 'undefined') {
        apiBase = window.location.origin
      }

      const cityIds = formData.cities
        .map(cityName => {
          const city = availableCities.find(c => c.name.toLowerCase() === cityName.toLowerCase())
          return city?.id
        })
        .filter(id => id !== undefined)

      const payload = {
        phone: formData.phone,
        description: formData.description,
        cityIds
      }

      if (apiBase && company?.id) {
        try {
          const response = await fetch(`${apiBase}/api/company/profile`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ ...payload, id: company.id }),
            mode: 'cors',
            credentials: 'omit'
          })

          if (response.ok) {
            // Update localStorage
            if (typeof window !== 'undefined') {
              const companies = JSON.parse(localStorage.getItem('pastroCompanies') || '[]')
              const updated = companies.map((c: Company) => 
                c.id === company.id 
                  ? { ...c, ...formData }
                  : c
              )
              localStorage.setItem('pastroCompanies', JSON.stringify(updated))
            }

            alert('Të dhënat u përditësuan me sukses!')
            router.push(companyId ? '/admin/companies' : '/')
          } else {
            throw new Error('Përditësimi dështoi')
          }
        } catch (apiError: any) {
          console.warn('API update failed, saving locally:', apiError)
          
          // Fallback to localStorage
          if (typeof window !== 'undefined' && company) {
            const companies = JSON.parse(localStorage.getItem('pastroCompanies') || '[]')
            const updated = companies.map((c: Company) => 
              c.id === company.id 
                ? { ...c, ...formData }
                : c
            )
            localStorage.setItem('pastroCompanies', JSON.stringify(updated))
            alert('Të dhënat u përditësuan lokal. Do të ruhen në databazë kur serveri të jetë i disponueshëm.')
            router.push(companyId ? '/admin/companies' : '/')
          }
        }
      }
    } catch (err: any) {
      setError(err.message || 'Ndodhi një gabim gjatë përditësimit')
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50">
        <Header />
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Duke ngarkuar të dhënat...</p>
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
            <Link href="/" className="text-blue-600 hover:underline">← Kthehu në Kryefaqe</Link>
          </div>
        </div>
        <Footer />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50">
      <Header />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Edito Të Dhënat e Kompanisë</h2>
          <p className="text-gray-600">Përditëso informacionet e kompanisë tuaj</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-lg p-8">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
              {error}
            </div>
          )}

          {/* Company Name (Read-only) */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">Emri i Kompanisë</label>
            <input
              type="text"
              value={company.name}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg bg-gray-100 cursor-not-allowed"
              readOnly
              disabled
            />
            <p className="text-xs text-gray-500 mt-1">Emri i kompanisë nuk mund të ndryshohet</p>
          </div>

          {/* Phone */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">Numri i Telefonit *</label>
            <div className="relative">
              <Phone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                placeholder="+383 XX XXX XXX"
                required
              />
            </div>
          </div>

          {/* Description */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">Përshkrimi i Kompanisë</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
              rows={4}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder="Tregoni klientëve për kompaninë dhe shërbimet tuaja..."
            />
          </div>

          {/* Cities */}
          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-4">Qytetet Operative *</label>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 max-h-60 overflow-y-auto border border-gray-200 rounded-lg p-4">
              {availableCities.map(city => (
                <label key={city.id} className="flex items-center space-x-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={formData.cities.includes(city.name)}
                    onChange={() => handleCityToggle(city.name)}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="text-sm text-gray-700">{city.name}</span>
                </label>
              ))}
            </div>
          </div>

          {/* Submit Buttons */}
          <div className="flex justify-between">
            <Link
              href={companyId ? '/admin/companies' : '/'}
              className="flex items-center px-6 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700"
            >
              <ChevronLeft className="w-5 h-5 mr-2" />
              Anulo
            </Link>
            <button
              type="submit"
              disabled={saving}
              className="flex items-center px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50"
            >
              <Save className="w-5 h-5 mr-2" />
              {saving ? 'Duke ruajtur...' : 'Ruaj Ndryshimet'}
            </button>
          </div>
        </form>
      </div>

      <Footer />
    </div>
  )
}

export default function EditCompanyPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50">
        <Header />
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Duke ngarkuar...</p>
          </div>
        </div>
        <Footer />
      </div>
    }>
      <EditCompanyContent />
    </Suspense>
  )
}


