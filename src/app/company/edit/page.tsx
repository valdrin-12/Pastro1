'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Header from '@/components/layout/Header'
import Footer from '@/components/common/Footer'
import { Building2, Phone, MapPin, Save, X, Loader2 } from 'lucide-react'

interface Company {
  id: string
  name: string
  phone: string
  description?: string
  cities: { id: string; name: string }[]
  services: { serviceId: string; serviceName: string; price: number }[]
}

interface City {
  id: string
  name: string
}

interface Service {
  id: string
  name: string
}

export default function EditCompanyPage() {
  const router = useRouter()
  const [company, setCompany] = useState<Company | null>(null)
  const [availableCities, setAvailableCities] = useState<City[]>([])
  const [availableServices, setAvailableServices] = useState<Service[]>([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  // Form data
  const [formData, setFormData] = useState({
    phone: '',
    description: '',
    selectedCityIds: [] as string[],
    services: [] as { serviceId: string; price: number }[]
  })

  useEffect(() => {
    loadData()
  }, [])

  const loadData = async () => {
    try {
      setLoading(true)
      
      // Merr userId nga localStorage
      let userId: string | null = null
      if (typeof window !== 'undefined') {
        const currentUser = localStorage.getItem('currentUser')
        if (currentUser) {
          try {
            const user = JSON.parse(currentUser)
            userId = user.id
          } catch (e) {
            console.error('Error parsing currentUser:', e)
          }
        }
      }

      if (!userId) {
        setError('Ju duhet të jeni të kyçur për të edituar kompaninë')
        setLoading(false)
        return
      }

      const apiBase = typeof window !== 'undefined' && window.location.protocol === 'file:' 
        ? 'http://localhost:3000' 
        : (typeof window !== 'undefined' ? window.location.origin : '')

      // Load company profile
      const companyRes = await fetch(`${apiBase}/api/company/profile?userId=${userId}`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
        mode: 'cors'
      })

      if (companyRes.ok) {
        const companyData = await companyRes.json()
        if (companyData.success && companyData.company) {
          setCompany(companyData.company)
          setFormData({
            phone: companyData.company.phone || '',
            description: companyData.company.description || '',
            selectedCityIds: companyData.company.cities.map((c: any) => c.id),
            services: companyData.company.services.map((s: any) => ({
              serviceId: s.serviceId,
              price: s.price
            }))
          })
        }
      }

      // Load cities and services
      const [citiesRes, servicesRes] = await Promise.all([
        fetch(`${apiBase}/api/cities`, { mode: 'cors' }),
        fetch(`${apiBase}/api/services`, { mode: 'cors' })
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
      console.error('Error loading data:', error)
      setError('Gabim gjatë ngarkimit të të dhënave')
    } finally {
      setLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setError('')
    setSuccess('')

    try {
      // Merr userId nga localStorage
      let userId: string | null = null
      if (typeof window !== 'undefined') {
        const currentUser = localStorage.getItem('currentUser')
        if (currentUser) {
          try {
            const user = JSON.parse(currentUser)
            userId = user.id
          } catch (e) {
            console.error('Error parsing currentUser:', e)
          }
        }
      }

      if (!userId) {
        setError('Ju duhet të jeni të kyçur')
        setSaving(false)
        return
      }

      const apiBase = typeof window !== 'undefined' && window.location.protocol === 'file:' 
        ? 'http://localhost:3000' 
        : (typeof window !== 'undefined' ? window.location.origin : '')

      const payload = {
        userId: userId,
        phone: formData.phone,
        description: formData.description,
        cities: formData.selectedCityIds,
        services: formData.services
      }

      const response = await fetch(`${apiBase}/api/company/profile`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        mode: 'cors'
      })

      if (response.ok) {
        const data = await response.json()
        setSuccess('Të dhënat u përditësuan me sukses!')
        setCompany(data.company)
        
        // Reload page after 2 seconds
        setTimeout(() => {
          router.push('/company/requests')
        }, 2000)
      } else {
        const errorData = await response.json()
        setError(errorData.error || 'Gabim gjatë përditësimit')
      }
    } catch (error) {
      console.error('Error updating company:', error)
      setError('Gabim gjatë përditësimit të të dhënave')
    } finally {
      setSaving(false)
    }
  }

  const toggleCity = (cityId: string) => {
    setFormData(prev => ({
      ...prev,
      selectedCityIds: prev.selectedCityIds.includes(cityId)
        ? prev.selectedCityIds.filter(id => id !== cityId)
        : [...prev.selectedCityIds, cityId]
    }))
  }

  const updateServicePrice = (serviceId: string, price: number) => {
    setFormData(prev => ({
      ...prev,
      services: prev.services.some(s => s.serviceId === serviceId)
        ? prev.services.map(s => s.serviceId === serviceId ? { ...s, price } : s)
        : [...prev.services, { serviceId, price }]
    }))
  }

  const removeService = (serviceId: string) => {
    setFormData(prev => ({
      ...prev,
      services: prev.services.filter(s => s.serviceId !== serviceId)
    }))
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50">
        <Header />
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <Loader2 className="h-12 w-12 text-blue-600 mx-auto animate-spin mb-4" />
            <p className="text-gray-600">Duke ngarkuar të dhënat...</p>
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
            <p className="text-gray-600 mb-4">Ju nuk keni kompani të regjistruar.</p>
            <button
              onClick={() => router.push('/register')}
              className="bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg"
            >
              Regjistro Kompani
            </button>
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
        <div className="bg-white rounded-xl shadow-lg p-6 md:p-8">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
              Menaxho Kompaninë
            </h1>
            <button
              onClick={() => router.back()}
              className="text-gray-600 hover:text-gray-900"
            >
              <X className="w-6 h-6" />
            </button>
          </div>

          {/* Company Name - Read Only */}
          <div className="mb-6 p-4 bg-gray-50 rounded-lg">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Emri i Kompanisë
            </label>
            <input
              type="text"
              value={company.name}
              disabled
              className="w-full px-4 py-2 bg-gray-100 border border-gray-300 rounded-lg text-gray-600 cursor-not-allowed"
            />
            <p className="mt-1 text-xs text-gray-500">
              Emri i kompanisë nuk mund të ndryshohet
            </p>
          </div>

          {error && (
            <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
              {error}
            </div>
          )}

          {success && (
            <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-lg text-green-700">
              {success}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Phone */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <Phone className="w-4 h-4 inline mr-2" />
                Telefon
              </label>
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData(prev => ({ ...prev, phone: e.target.value }))}
                required
                minLength={8}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="+383 44 123 456"
              />
            </div>

            {/* Description */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Përshkrimi
              </label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                rows={4}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Përshkrimi i kompanisë..."
              />
            </div>

            {/* Cities */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                <MapPin className="w-4 h-4 inline mr-2" />
                Qytetet
              </label>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3 max-h-60 overflow-y-auto p-3 border border-gray-300 rounded-lg">
                {availableCities.map(city => (
                  <label
                    key={city.id}
                    className="flex items-center space-x-2 cursor-pointer hover:bg-gray-50 p-2 rounded"
                  >
                    <input
                      type="checkbox"
                      checked={formData.selectedCityIds.includes(city.id)}
                      onChange={() => toggleCity(city.id)}
                      className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                    />
                    <span className="text-sm text-gray-700">{city.name}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Services */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Shërbimet dhe Çmimet
              </label>
              <div className="space-y-3 max-h-60 overflow-y-auto p-3 border border-gray-300 rounded-lg">
                {availableServices.map(service => {
                  const serviceData = formData.services.find(s => s.serviceId === service.id)
                  const price = serviceData?.price || 0
                  
                  return (
                    <div key={service.id} className="flex items-center justify-between p-2 hover:bg-gray-50 rounded">
                      <span className="text-sm text-gray-700 flex-1">{service.name}</span>
                      <div className="flex items-center space-x-2">
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          value={price}
                          onChange={(e) => updateServicePrice(service.id, parseFloat(e.target.value) || 0)}
                          placeholder="0.00"
                          className="w-24 px-2 py-1 border border-gray-300 rounded text-sm"
                        />
                        <span className="text-sm text-gray-600">€</span>
                        {price > 0 && (
                          <button
                            type="button"
                            onClick={() => removeService(service.id)}
                            className="text-red-600 hover:text-red-700"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  )
                })}
              </div>
              <p className="mt-2 text-xs text-gray-500">
                Vendosni çmimin për shërbimet që ofroni. Nëse çmimi është 0, shërbimi nuk do të shfaqet.
              </p>
            </div>

            {/* Submit Button */}
            <div className="flex justify-end space-x-4 pt-4 border-t">
              <button
                type="button"
                onClick={() => router.back()}
                className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50"
              >
                Anulo
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
              >
                {saving ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Duke ruajtur...
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4 mr-2" />
                    Ruaj Ndryshimet
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>

      <Footer />
    </div>
  )
}

