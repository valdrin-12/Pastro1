'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Header from '@/components/layout/Header'
import Footer from '@/components/common/Footer'
import { Building2, User, Mail, Lock, Phone, MapPin, Sparkles, Upload, CheckCircle, ChevronRight, ChevronLeft } from 'lucide-react'

interface FormData {
  providerType: 'company' | 'individual' | null
  email: string
  password: string
  confirmPassword: string
  companyName: string
  phone: string
  description: string
  cities: string[]
  services: { name: string; price: number; id?: string }[]
  photos: File[]
  location?: { lat: number; lng: number }
}

export default function CompanyRegisterPage() {
  const router = useRouter()
  const [currentStep, setCurrentStep] = useState(1)
  const [formData, setFormData] = useState<FormData>({
    providerType: null,
    email: '',
    password: '',
    confirmPassword: '',
    companyName: '',
    phone: '',
    description: '',
    cities: [],
    services: [],
    photos: []
  })
  const [availableCities, setAvailableCities] = useState<any[]>([])
  const [availableServices, setAvailableServices] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    loadCitiesAndServices()
    checkLoggedInUser()
  }, [])

  const checkLoggedInUser = () => {
    if (typeof window !== 'undefined') {
      const currentUser = localStorage.getItem('currentUser')
      if (currentUser) {
        try {
          const user = JSON.parse(currentUser)
          if (user.role === 'USER' && user.email) {
            setFormData(prev => ({ ...prev, email: user.email }))
          }
        } catch (e) {
          console.error('Error parsing currentUser:', e)
        }
      }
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
          console.warn('API fetch failed, using defaults:', error)
        }
      }
    } catch (error) {
      console.error('Error loading cities and services:', error)
    }
  }

  const nextStep = () => {
    if (validateStep()) {
      setCurrentStep(prev => Math.min(prev + 1, 7))
      setError('')
    }
  }

  const prevStep = () => {
    setCurrentStep(prev => Math.max(prev - 1, 1))
    setError('')
  }

  const validateStep = (): boolean => {
    switch (currentStep) {
      case 1:
        if (!formData.providerType) {
          setError('Ju lutemi zgjidhni llojin e ofruesit')
          return false
        }
        break
      case 2:
        if (!formData.email || !formData.password || !formData.confirmPassword) {
          setError('Ju lutemi plotësoni të gjitha fushat')
          return false
        }
        if (formData.password !== formData.confirmPassword) {
          setError('Fjalëkalimet nuk përputhen')
          return false
        }
        if (formData.password.length < 6) {
          setError('Fjalëkalimi duhet të jetë të paktën 6 karaktere')
          return false
        }
        break
      case 3:
        if (!formData.companyName || !formData.phone) {
          setError('Ju lutemi plotësoni të gjitha fushat e detyrueshme')
          return false
        }
        break
      case 4:
        if (formData.cities.length === 0) {
          setError('Ju lutemi zgjidhni të paktën një qytet operativ')
          return false
        }
        break
      case 5:
        if (formData.services.length === 0) {
          setError('Ju lutemi shtoni të paktën një shërbim')
          return false
        }
        break
    }
    return true
  }

  const handleCityToggle = (cityName: string) => {
    setFormData(prev => ({
      ...prev,
      cities: prev.cities.includes(cityName)
        ? prev.cities.filter(c => c !== cityName)
        : [...prev.cities, cityName]
    }))
  }

  const addService = () => {
    setFormData(prev => ({
      ...prev,
      services: [...prev.services, { name: '', price: 0 }]
    }))
  }

  const updateService = (index: number, field: 'name' | 'price', value: string | number) => {
    setFormData(prev => ({
      ...prev,
      services: prev.services.map((s, i) => 
        i === index ? { ...s, [field]: value } : s
      )
    }))
  }

  const removeService = (index: number) => {
    setFormData(prev => ({
      ...prev,
      services: prev.services.filter((_, i) => i !== index)
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')

    try {
      let apiBase = typeof window !== 'undefined' && window.location.protocol === 'file:' 
        ? 'http://localhost:3000' 
        : ''

      if (!apiBase && typeof window !== 'undefined') {
        apiBase = window.location.origin
      }

      // Map cities and services to IDs
      const cityIds = formData.cities
        .map(cityName => {
          const city = availableCities.find(c => 
            c.name.toLowerCase() === cityName.toLowerCase()
          )
          return city?.id
        })
        .filter(id => id !== undefined)

      const servicePayloads = formData.services
        .map(service => {
          const dbService = availableServices.find(s => 
            s.name.toLowerCase() === service.name.toLowerCase()
          )
          if (dbService && service.price > 0) {
            return {
              serviceId: dbService.id,
              price: service.price
            }
          }
          return null
        })
        .filter(s => s !== null)

      // Check if user is logged in
      let userId: string | undefined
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

      const payload = {
        userId,
        companyName: formData.companyName,
        email: userId ? undefined : formData.email, // Only send email if not logged in
        password: userId ? undefined : formData.password, // Only send password if not logged in
        phone: formData.phone,
        description: formData.description,
        cities: cityIds,
        services: servicePayloads,
        providerType: formData.providerType
      }

      if (apiBase) {
        try {
          const response = await fetch(`${apiBase}/api/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload),
            mode: 'cors',
            credentials: 'omit'
          })

          if (response.ok) {
            const data = await response.json()
            
            // Save to localStorage
            if (typeof window !== 'undefined') {
              const company = {
                id: data.company?.id || `company_${Date.now()}`,
                name: formData.companyName,
                email: formData.email,
                phone: formData.phone,
                description: formData.description,
                cities: formData.cities,
                services: formData.services,
                status: 'pending'
              }
              
              const companies = JSON.parse(localStorage.getItem('pastroCompanies') || '[]')
              companies.push(company)
              localStorage.setItem('pastroCompanies', JSON.stringify(companies))

              // Update currentUser
              const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}')
              currentUser.companyName = formData.companyName
              currentUser.role = 'COMPANY'
              localStorage.setItem('currentUser', JSON.stringify(currentUser))
            }

            alert('Regjistrimi u krye me sukses! Kompania juaj do të shqyrtrohet nga admini.')
            router.push('/')
          } else {
            const errorData = await response.json()
            throw new Error(errorData.error || 'Regjistrimi dështoi')
          }
        } catch (apiError: any) {
          console.warn('API registration failed, saving locally:', apiError)
          
          // Fallback to localStorage
          if (typeof window !== 'undefined') {
            const company = {
              id: `company_${Date.now()}`,
              name: formData.companyName,
              email: formData.email,
              phone: formData.phone,
              description: formData.description,
              cities: formData.cities,
              services: formData.services,
              status: 'pending'
            }
            
            const companies = JSON.parse(localStorage.getItem('pastroCompanies') || '[]')
            companies.push(company)
            localStorage.setItem('pastroCompanies', JSON.stringify(companies))

            alert('Kompania u ruajt lokal. Do të ruhet në databazë kur serveri të jetë i disponueshëm.')
            router.push('/')
          }
        }
      }
    } catch (err: any) {
      setError(err.message || 'Ndodhi një gabim gjatë regjistrimit')
    } finally {
      setLoading(false)
    }
  }

  const renderStepContent = () => {
    switch (currentStep) {
      case 1:
        return (
          <div className="space-y-6">
            <h3 className="text-xl font-semibold text-gray-900 mb-6">Zgjidhni Llojin e Ofruesit</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div
                onClick={() => setFormData(prev => ({ ...prev, providerType: 'company' }))}
                className={`border-2 rounded-xl p-6 cursor-pointer transition-colors ${
                  formData.providerType === 'company' ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-blue-300'
                }`}
              >
                <div className="text-center">
                  <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <Building2 className="h-8 w-8 text-blue-600" />
                  </div>
                  <h4 className="text-lg font-semibold text-gray-900 mb-2">Kompani Pastrimi</h4>
                  <p className="text-sm text-gray-600">Për kompani të regjistruara dhe biznese</p>
                </div>
              </div>
              <div
                onClick={() => setFormData(prev => ({ ...prev, providerType: 'individual' }))}
                className={`border-2 rounded-xl p-6 cursor-pointer transition-colors ${
                  formData.providerType === 'individual' ? 'border-green-500 bg-green-50' : 'border-gray-200 hover:border-green-300'
                }`}
              >
                <div className="text-center">
                  <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
                    <User className="h-8 w-8 text-green-600" />
                  </div>
                  <h4 className="text-lg font-semibold text-gray-900 mb-2">Pastrues i Pavarur</h4>
                  <p className="text-sm text-gray-600">Për individë që ofrojnë shërbime pastrimi</p>
                </div>
              </div>
            </div>
          </div>
        )

      case 2:
        return (
          <div className="space-y-6">
            <h3 className="text-xl font-semibold text-gray-900 mb-6">Informacioni i Llogarisë</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Email *</label>
                <div className="relative">
                  <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData(prev => ({ ...prev, email: e.target.value }))}
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    placeholder="kompani@example.com"
                    required
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Fjalëkalimi *</label>
                <div className="relative">
                  <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                  <input
                    type="password"
                    value={formData.password}
                    onChange={(e) => setFormData(prev => ({ ...prev, password: e.target.value }))}
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    placeholder="Minimumi 6 karaktere"
                    required
                  />
                </div>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Konfirmo Fjalëkalimin *</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                <input
                  type="password"
                  value={formData.confirmPassword}
                  onChange={(e) => setFormData(prev => ({ ...prev, confirmPassword: e.target.value }))}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  placeholder="Konfirmo fjalëkalimin"
                  required
                />
              </div>
            </div>
          </div>
        )

      case 3:
        return (
          <div className="space-y-6">
            <h3 className="text-xl font-semibold text-gray-900 mb-6">Informacioni i Kompanisë</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">Emri i Kompanisë *</label>
                <div className="relative">
                  <Building2 className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                  <input
                    type="text"
                    value={formData.companyName}
                    onChange={(e) => setFormData(prev => ({ ...prev, companyName: e.target.value }))}
                    className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    placeholder="Emri i kompanisë suaj"
                    required
                  />
                </div>
              </div>
              <div>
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
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">Përshkrimi i Kompanisë</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData(prev => ({ ...prev, description: e.target.value }))}
                rows={4}
                className="w-full px-3 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                placeholder="Tregoni klientëve për kompaninë dhe shërbimet tuaja..."
              />
            </div>
          </div>
        )

      case 4:
        return (
          <div className="space-y-6">
            <h3 className="text-xl font-semibold text-gray-900 mb-6">Qytetet Operative *</h3>
            <p className="text-gray-600 mb-4">Zgjidhni të gjitha qytetet ku kompania juaj ofron shërbime</p>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 max-h-96 overflow-y-auto border border-gray-200 rounded-lg p-4">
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
        )

      case 5:
        return (
          <div className="space-y-6">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-semibold text-gray-900">Shërbimet & Çmimet *</h3>
              <button
                type="button"
                onClick={addService}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 text-sm flex items-center"
              >
                <Sparkles className="w-4 h-4 mr-1" />
                Shto Shërbim
              </button>
            </div>
            <div className="space-y-4">
              {formData.services.map((service, index) => (
                <div key={index} className="flex gap-4 items-end border border-gray-200 rounded-lg p-4">
                  <div className="flex-1">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Shërbimi</label>
                    <select
                      value={service.name}
                      onChange={(e) => updateService(index, 'name', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="">Zgjidhni shërbimin</option>
                      {availableServices.map(s => (
                        <option key={s.id} value={s.name}>{s.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="w-32">
                    <label className="block text-sm font-medium text-gray-700 mb-2">Çmimi (€)</label>
                    <input
                      type="number"
                      value={service.price}
                      onChange={(e) => updateService(index, 'price', parseFloat(e.target.value) || 0)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                      min="0"
                      step="0.01"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => removeService(index)}
                    className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700"
                  >
                    Fshije
                  </button>
                </div>
              ))}
              {formData.services.length === 0 && (
                <p className="text-gray-500 text-center py-8">Nuk ka shërbime të shtuara. Klikoni "Shto Shërbim" për të shtuar.</p>
              )}
            </div>
          </div>
        )

      case 6:
        return (
          <div className="space-y-6">
            <h3 className="text-xl font-semibold text-gray-900 mb-6">
              {formData.providerType === 'individual' ? 'Regjistrim Falas' : 'Pagesa për Regjistrimin'}
            </h3>
            <div className={`${formData.providerType === 'individual' ? 'bg-green-50 border-green-200' : 'bg-blue-50 border-blue-200'} border rounded-lg p-6`}>
              <p className="text-gray-700 mb-4">
                {formData.providerType === 'individual' 
                  ? 'Si pastrues i pavarur, regjistrimi juaj është falas!'
                  : 'Për të regjistruar kompaninë tuaj, duhet të paguani një tarifë regjistrimi prej €5.00.'}
              </p>
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="flex justify-between items-center">
                  <span className="text-gray-600">Total</span>
                  <span className={`text-xl font-bold ${formData.providerType === 'individual' ? 'text-green-600' : 'text-blue-600'}`}>
                    {formData.providerType === 'individual' ? '€0.00' : '€5.00'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        )

      case 7:
        return (
          <div className="space-y-6">
            <h3 className="text-xl font-semibold text-gray-900 mb-6">Përmbledhje</h3>
            <div className="bg-gray-50 rounded-lg p-6 space-y-4">
              <div>
                <span className="font-medium text-gray-700">Emri i Kompanisë:</span>
                <span className="ml-2 text-gray-900">{formData.companyName}</span>
              </div>
              <div>
                <span className="font-medium text-gray-700">Email:</span>
                <span className="ml-2 text-gray-900">{formData.email}</span>
              </div>
              <div>
                <span className="font-medium text-gray-700">Telefon:</span>
                <span className="ml-2 text-gray-900">{formData.phone}</span>
              </div>
              <div>
                <span className="font-medium text-gray-700">Qytetet:</span>
                <span className="ml-2 text-gray-900">{formData.cities.join(', ')}</span>
              </div>
              <div>
                <span className="font-medium text-gray-700">Shërbimet:</span>
                <div className="ml-2 mt-1">
                  {formData.services.map((s, i) => (
                    <div key={i} className="text-gray-900">
                      {s.name} - €{s.price.toFixed(2)}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )

      default:
        return null
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50">
      <Header />

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Regjistro Ofruesin e Pastrimit</h2>
          <p className="text-gray-600">Bashkohuni me platformën kryesore të shërbimeve të pastrimit</p>
        </div>

        {/* Step Indicator */}
        <div className="flex justify-center items-center mb-8">
          {[1, 2, 3, 4, 5, 6, 7].map((step) => (
            <div key={step} className="flex items-center">
              <div
                className={`w-8 h-8 rounded-full flex items-center justify-center font-semibold transition-colors ${
                  step === currentStep
                    ? 'bg-blue-600 text-white'
                    : step < currentStep
                    ? 'bg-green-500 text-white'
                    : 'bg-gray-200 text-gray-600'
                }`}
              >
                {step < currentStep ? <CheckCircle className="w-5 h-5" /> : step}
              </div>
              {step < 7 && (
                <div
                  className={`w-8 h-1 mx-1 transition-colors ${
                    step < currentStep ? 'bg-green-500' : 'bg-gray-200'
                  }`}
                />
              )}
            </div>
          ))}
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="bg-white rounded-xl shadow-lg p-8">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
              {error}
            </div>
          )}

          {renderStepContent()}

          {/* Navigation Buttons */}
          <div className="flex justify-between mt-8">
            <button
              type="button"
              onClick={prevStep}
              disabled={currentStep === 1}
              className="flex items-center px-6 py-3 bg-gray-600 text-white rounded-lg hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-5 h-5 mr-2" />
              Mëparshëm
            </button>
            {currentStep < 7 ? (
              <button
                type="button"
                onClick={nextStep}
                className="flex items-center px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
              >
                Tjetër
                <ChevronRight className="w-5 h-5 ml-2" />
              </button>
            ) : (
              <button
                type="submit"
                disabled={loading}
                className="flex items-center px-6 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50"
              >
                {loading ? 'Duke regjistruar...' : 'Përfundo Regjistrimin'}
              </button>
            )}
          </div>
        </form>
      </div>

      <Footer />
    </div>
  )
}


