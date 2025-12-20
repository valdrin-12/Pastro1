'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Header from '@/components/layout/Header'
import CompanyCard from '@/components/company/CompanyCard'
import CompanyCarousel from '@/components/company/CompanyCarousel'
import ServiceCard from '@/components/service/ServiceCard'
import CleaningOptionModal from '@/components/modals/CleaningOptionModal'
import ServiceRequestFormModal, { ServiceRequestData } from '@/components/modals/ServiceRequestFormModal'
import { 
  Building2, Home, Sparkles, TreePine, FlaskConical, Car,
  Search, MapPin, Users, CheckCircle, Shield, Clock, Star, BookOpen, Lightbulb, FileText
} from 'lucide-react'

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

interface City {
  id: string
  name: string
}

interface Service {
  id: string
  name: string
}

interface ServiceCategory {
  id: string
  name: string
  icon: string
  color: string
  link: string
  description?: string
}

const defaultCategories: ServiceCategory[] = [
  { id: 'zyres', name: 'Pastrimi i Zyrës', icon: 'building', color: 'border-orange-500', link: '/services/office', description: '' },
  { id: 'brendshem', name: 'Pastrimi i Shtëpisë', icon: 'home', color: 'border-yellow-500', link: '/services/home', description: '' },
  { id: 'thelle', name: 'Pastrimi i Detajuar', icon: 'sparkles', color: 'border-purple-500', link: '/services/deep', description: '' },
  { id: 'oborreve', name: 'Pastrimi i Oborreve', icon: 'tree-pine', color: 'border-green-500', link: '/services/yard', description: '' },
  { id: 'kimik', name: 'Pastrimi Kimik', icon: 'flask-conical', color: 'border-cyan-500', link: '/services/chemical', description: '' },
  { id: 'veturave', name: 'Pastrimi i Veturave', icon: 'car', color: 'border-indigo-500', link: '/services/car', description: '' }
]

const iconMap: Record<string, any> = {
  building: Building2,
  home: Home,
  sparkles: Sparkles,
  'tree-pine': TreePine,
  'flask-conical': FlaskConical,
  car: Car
}

export default function HomePage() {
  const router = useRouter()
  const [companies, setCompanies] = useState<Company[]>([])
  const [cities, setCities] = useState<City[]>([])
  const [services, setServices] = useState<Service[]>([])
  const [serviceCategories, setServiceCategories] = useState<ServiceCategory[]>(defaultCategories)
  const [searchTerm, setSearchTerm] = useState('')
  const [projectDescription, setProjectDescription] = useState('')
  const [selectedCity, setSelectedCity] = useState('')
  const [selectedService, setSelectedService] = useState('')
  const [loading, setLoading] = useState(true)
  const [pendingCompanyId, setPendingCompanyId] = useState<string | null>(null)
  const [showCleaningModal, setShowCleaningModal] = useState(false)
  const [showServiceRequestModal, setShowServiceRequestModal] = useState(false)
  const [selectedCompanyId, setSelectedCompanyId] = useState<string | null>(null)
  const [selectedCompanyName, setSelectedCompanyName] = useState<string>('')

  useEffect(() => {
    fetchData()
    loadServiceCategories()
  }, [])

  const fetchData = async () => {
    try {
      // Try API first
      let apiBase = typeof window !== 'undefined' && window.location.protocol === 'file:' 
        ? 'http://localhost:3000' 
        : ''

      if (!apiBase) {
        // Try to fetch from current origin
        const [companiesRes, citiesRes, servicesRes] = await Promise.all([
          fetch('/api/companies'),
          fetch('/api/cities'),
          fetch('/api/services')
        ])
        
        const [companiesData, citiesData, servicesData] = await Promise.all([
          companiesRes.json(),
          citiesRes.json(),
          servicesRes.json()
        ])

        setCompanies(companiesData.companies || [])
        setCities(citiesData.cities || [])
        setServices(servicesData.services || [])
      } else {
        // Fallback to localStorage for file:// protocol
        const storedCompanies = JSON.parse(localStorage.getItem('pastroCompanies') || '[]')
        const approvedCompanies = storedCompanies.filter((c: any) => 
          c.status === 'approved' || !c.status
        )
        setCompanies(approvedCompanies)
      }
    } catch (error) {
      console.error('Error fetching data:', error)
      // Fallback to localStorage
      if (typeof window !== 'undefined') {
        const storedCompanies = JSON.parse(localStorage.getItem('pastroCompanies') || '[]')
        const approvedCompanies = storedCompanies.filter((c: any) => 
          c.status === 'approved' || !c.status
        )
        setCompanies(approvedCompanies)
      }
    } finally {
      setLoading(false)
    }
  }

  const loadServiceCategories = () => {
    if (typeof window !== 'undefined') {
      const editedCategories = JSON.parse(localStorage.getItem('serviceCategories') || '{}')
      const categories = defaultCategories.map(cat => {
        if (editedCategories[cat.id]) {
          return { ...cat, ...editedCategories[cat.id] }
        }
        return cat
      })
      setServiceCategories(categories)
    }
  }

  const filteredCompanies = companies.filter(company => {
    // Search in project description, search term, company name, and description
    const searchText = `${projectDescription} ${searchTerm}`.toLowerCase()
    const matchesSearch = !searchText.trim() || 
      company.name.toLowerCase().includes(searchText) ||
      (company.description && company.description.toLowerCase().includes(searchText)) ||
      (projectDescription && (
        company.name.toLowerCase().includes(projectDescription.toLowerCase()) ||
        (company.description && company.description.toLowerCase().includes(projectDescription.toLowerCase()))
      ))
    
    const matchesCity = !selectedCity || (() => {
      if (!company.cities) return false
      if (Array.isArray(company.cities)) {
        return company.cities.some((c: any) => {
          if (typeof c === 'string') return c === selectedCity
          return c.name === selectedCity || c.id === selectedCity
        })
      }
      return false
    })()
    
    const matchesService = !selectedService || (() => {
      if (!company.services) return false
      return company.services.some((s: any) => {
        if (typeof s === 'string') return s === selectedService
        return s.name === selectedService || s.id === selectedService
      })
    })()
    
    return matchesSearch && matchesCity && matchesService
  })

  const handleCompanyClick = (companyId: string) => {
    // Check if user is admin or company
    if (typeof window !== 'undefined') {
      const currentUser = localStorage.getItem('currentUser')
      let isAdmin = false
      let isCompany = false

      if (currentUser) {
        try {
          const user = JSON.parse(currentUser)
          isAdmin = user.role === 'admin' || user.email === 'admin@pastro.com' || user.id === 0
          isCompany = user.role === 'COMPANY' || user.role === 'company' || user.companyName || user.company
        } catch (e) {
          console.error('Error parsing currentUser:', e)
        }
      }

      // If admin or company, navigate directly
      if (isAdmin || isCompany) {
        localStorage.setItem('viewingCompanyId', companyId)
        router.push(`/company/${companyId}`)
        return
      }

      // For visitors, show cleaning option modal
      const company = companies.find(c => c.id === companyId)
      setSelectedCompanyId(companyId)
      setSelectedCompanyName(company?.name || '')
      setShowCleaningModal(true)
    }
  }

  const handleCleaningOptionSelect = (option: 'one-time' | 'recurring') => {
    setShowCleaningModal(false)
    
    if (option === 'one-time') {
      // Show service request form
      setShowServiceRequestModal(true)
    } else {
      // Navigate directly to company page for recurring
      if (selectedCompanyId) {
        localStorage.setItem('viewingCompanyId', selectedCompanyId)
        localStorage.setItem('selectedCleaningOption', 'recurring')
        router.push(`/company/${selectedCompanyId}`)
      }
    }
  }

  const handleServiceRequestSubmit = async (data: ServiceRequestData) => {
    try {
      // Try to submit to API
      let apiBase = typeof window !== 'undefined' && window.location.protocol === 'file:' 
        ? 'http://localhost:3000' 
        : ''

      if (!apiBase) {
        apiBase = typeof window !== 'undefined' ? window.location.origin : ''
      }

      // Try port 3000 first, then 3001
      let success = false
      for (const port of ['3000', '3001']) {
        try {
          const base = `http://localhost:${port}`
          const controller = new AbortController()
          const timeoutId = setTimeout(() => controller.abort(), 5000)

          const response = await fetch(`${base}/api/service-requests`, {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify(data),
            mode: 'cors',
            credentials: 'omit',
            signal: controller.signal
          })

          clearTimeout(timeoutId)

          if (response.ok) {
            success = true
            alert('Kërkesa u dërgua me sukses!')
            break
          }
        } catch (error) {
          console.warn(`Failed to submit to port ${port}:`, error)
        }
      }

      // Fallback to localStorage
      if (!success && typeof window !== 'undefined') {
        const localRequests = JSON.parse(localStorage.getItem('localServiceRequests') || '[]')
        const newRequest = {
          ...data,
          id: `local_${Date.now()}`,
          fromLocalStorage: true,
          createdAt: new Date().toISOString()
        }
        localRequests.push(newRequest)
        localStorage.setItem('localServiceRequests', JSON.stringify(localRequests))
        alert('Kërkesa u ruajt lokal. Do të procesohet kur serveri të jetë i disponueshëm.')
      }

      // Navigate to company page
      if (selectedCompanyId) {
        localStorage.setItem('viewingCompanyId', selectedCompanyId)
        router.push(`/company/${selectedCompanyId}`)
      }
    } catch (error) {
      console.error('Error submitting service request:', error)
      throw error
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50">
      <Header />

      {/* Hero Section - Thumbtack Style */}
      <section className="py-16 md:py-24 bg-gradient-to-br from-blue-50 via-white to-green-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900 mb-4">
              Pastrimi i shtëpisë,
              <br />
              <span className="text-blue-600">Pastrimi i zyrës,</span>
              <br />
              <span className="text-green-600">Pastrimi profesional,</span>
              <br />
              <span className="text-gray-700">bërë i lehtë.</span>
            </h1>
            <p className="text-lg md:text-xl text-gray-600 max-w-2xl mx-auto">
              Lidhuni me kompani të besueshme pastrimi nëpër qytetet e Kosovës. 
              Nga pastrimi i shtëpisë deri te mirëmbajtja e zyrës, ne ju mbulojmë.
            </p>
          </div>
          
          {/* Enhanced Search Section - Thumbtack Style */}
          <div className="bg-white rounded-2xl shadow-xl p-6 md:p-8 max-w-4xl mx-auto">
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Përshkruani projektin ose problemin tuaj — jini sa më të detajuar që të doni.
              </label>
              <textarea
                placeholder="P.sh., 'Kam nevojë për pastrim të thellë të shtëpisë sime 3+1 në Prishtinë. Dëshiroj pastrim të dritareve, dyshemesë dhe banjove. Shtëpia është rreth 120m².'"
                value={projectDescription}
                onChange={(e) => setProjectDescription(e.target.value)}
                rows={4}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
              />
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
              <div className="relative">
                <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                <select
                  value={selectedCity}
                  onChange={(e) => setSelectedCity(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent appearance-none bg-white"
                >
                  <option value="">Zgjidhni qytetin</option>
                  {cities.map(city => (
                    <option key={city.id} value={city.id}>{city.name}</option>
                  ))}
                </select>
              </div>
              
              <div className="relative">
                <Sparkles className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-5 w-5" />
                <select
                  value={selectedService}
                  onChange={(e) => setSelectedService(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent appearance-none bg-white"
                >
                  <option value="">Zgjidhni shërbimin</option>
                  {services.map(service => (
                    <option key={service.id} value={service.id}>{service.name}</option>
                  ))}
                </select>
              </div>
              
              <button 
                onClick={() => {
                  // Trigger search
                  const event = new Event('input', { bubbles: true })
                  document.dispatchEvent(event)
                }}
                className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors font-medium flex items-center justify-center"
              >
                <Search className="h-5 w-5 mr-2" />
                Kërko
              </button>
            </div>
            
            {selectedCity && (
              <p className="text-sm text-gray-600 text-center">
                Profesionistë për çdo projekt në <span className="font-semibold">{cities.find(c => c.id === selectedCity)?.name || selectedCity}</span>.
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Why Customers Love Pastro.com - Thumbtack Style */}
      <section className="py-16 bg-white border-y border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-8 text-center">
            Pse klientët na duan Pastro.com.
          </h2>
          <p className="text-center text-gray-600 mb-12 max-w-3xl mx-auto">
            Çdo ditë, mijëra klientë si ju mbështeten në Pastro.com për të kujdesur për shtëpitë e tyre— 
            dhe ne ju mbështesim nëse gjërat nuk shkojnë siç duhet.
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="bg-blue-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                <Clock className="h-8 w-8 text-blue-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Arri te punësimi më shpejt.</h3>
              <p className="text-gray-600">
                Ndani detajet për projektin tuaj me fjalët tuaja, që ne të gjejmë përshtatjen më të mirë për ju.
              </p>
            </div>
            
            <div className="text-center">
              <div className="bg-green-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                <MapPin className="h-8 w-8 text-green-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Shihni vetëm profesionistë lokalë, të besueshëm.</h3>
              <p className="text-gray-600">
                Do t'ju tregojmë vetëm profesionistë për të cilët jemi të sigurt që mund ta bëjnë punën.
              </p>
            </div>
            
            <div className="text-center">
              <div className="bg-purple-100 rounded-full w-16 h-16 flex items-center justify-center mx-auto mb-4">
                <Shield className="h-8 w-8 text-purple-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Punë e bërë siç duhet—e garantuar.</h3>
              <p className="text-gray-600">
                Nëse puna nuk bëhet siç u ra dakord, ju mund të merrni deri në 2,500€ përsëri. Kushtet zbatohen.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-12 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            <div className="flex flex-col items-center">
              <Users className="h-12 w-12 text-blue-600 mb-4" />
              <h3 className="text-3xl font-bold text-gray-900">{companies.length}</h3>
              <p className="text-gray-600">Kompani të Regjistruara</p>
            </div>
            <div className="flex flex-col items-center">
              <MapPin className="h-12 w-12 text-green-600 mb-4" />
              <h3 className="text-3xl font-bold text-gray-900">{cities.length}</h3>
              <p className="text-gray-600">Qytete të Mbuluara</p>
            </div>
            <div className="flex flex-col items-center">
              <CheckCircle className="h-12 w-12 text-purple-600 mb-4" />
              <h3 className="text-3xl font-bold text-gray-900">{services.length}</h3>
              <p className="text-gray-600">Lloje Shërbimesh</p>
            </div>
          </div>
        </div>
      </section>

      {/* Service Categories Section - Enhanced */}
      <section className="py-16 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-4 text-center">Eksploroni më shumë projekte.</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6 mb-12">
            {serviceCategories.map(category => {
              const IconComponent = iconMap[category.icon] || Building2
              return (
                <ServiceCard
                  key={category.id}
                  name={category.name}
                  description={category.description}
                  icon={IconComponent}
                  href={category.link}
                  color={category.color}
                />
              )
            })}
          </div>
          
          {/* Additional Services */}
          <div className="mt-12">
            <h3 className="text-2xl font-bold text-gray-900 mb-6">Mirëmbajtja e Shtëpisë</h3>
            <p className="text-gray-600 mb-6 max-w-3xl">
              Këto detyra të bezdisshme përdor të hane tërë fundjavën tuaj. Jo më.
            </p>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="bg-gray-50 rounded-lg p-6 hover:shadow-lg transition-shadow cursor-pointer">
                <Building2 className="h-8 w-8 text-blue-600 mb-3" />
                <h4 className="text-lg font-semibold text-gray-900 mb-2">Pastrimi i Shtëpisë</h4>
                <p className="text-gray-600 text-sm">Shërbime profesionale pastrimi për shtëpinë tuaj.</p>
              </div>
              <div className="bg-gray-50 rounded-lg p-6 hover:shadow-lg transition-shadow cursor-pointer">
                <Sparkles className="h-8 w-8 text-purple-600 mb-3" />
                <h4 className="text-lg font-semibold text-gray-900 mb-2">Pastrimi i Detajuar</h4>
                <p className="text-gray-600 text-sm">Pastrim i thellë për të gjitha hapësirat tuaja.</p>
              </div>
              <div className="bg-gray-50 rounded-lg p-6 hover:shadow-lg transition-shadow cursor-pointer">
                <Home className="h-8 w-8 text-yellow-600 mb-3" />
                <h4 className="text-lg font-semibold text-gray-900 mb-2">Mirëmbajtje e Rregullt</h4>
                <p className="text-gray-600 text-sm">Plan pastrimi mujor ose javor për shtëpinë tuaj.</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Resources Section - Thumbtack Style */}
      <section className="py-16 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">Burime për shtëpinë tuaj.</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Ndonjëherë fillimi është pjesa më e vështirë. Ne kemi udhëzime eksperte për projektin tuaj të ardhshëm.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white rounded-lg p-6 shadow-md hover:shadow-lg transition-shadow">
              <div className="bg-blue-100 rounded-lg w-12 h-12 flex items-center justify-center mb-4">
                <FileText className="h-6 w-6 text-blue-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Udhëzues për çmimet</h3>
              <p className="text-gray-600">
                Vlerësoni kostot për të gjitha projektet tuaja të shtëpisë.
              </p>
            </div>
            
            <div className="bg-white rounded-lg p-6 shadow-md hover:shadow-lg transition-shadow">
              <div className="bg-green-100 rounded-lg w-12 h-12 flex items-center justify-center mb-4">
                <Lightbulb className="h-6 w-6 text-green-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Këshilla për mirëmbajtje</h3>
              <p className="text-gray-600">
                Këshilla për të mbajtur shtëpinë tuaj në gjendje të shkëlqyer gjatë gjithë vitit.
              </p>
            </div>
            
            <div className="bg-white rounded-lg p-6 shadow-md hover:shadow-lg transition-shadow">
              <div className="bg-purple-100 rounded-lg w-12 h-12 flex items-center justify-center mb-4">
                <BookOpen className="h-6 w-6 text-purple-600" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Udhëzues për projekte</h3>
              <p className="text-gray-600">
                Udhëzues "Si të bëhet" për DIY dhe punësimin e profesionistëve.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Companies Carousel */}
      {companies.length > 0 && (
        <CompanyCarousel 
          companies={companies.slice(0, 17)} 
          onCompanyClick={handleCompanyClick}
        />
      )}

      {/* Companies Grid Section */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h3 className="text-3xl font-bold text-gray-900 mb-8 text-center">
            {filteredCompanies.length} Kompani të Gjetura
          </h3>
          
          {loading ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
              <p className="mt-4 text-gray-600">Duke ngarkuar kompanitë...</p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
                {filteredCompanies.map(company => (
                  <div key={company.id} className="h-full">
                    <CompanyCard
                      company={company}
                      onViewDetails={handleCompanyClick}
                    />
                  </div>
                ))}
              </div>
              
              {filteredCompanies.length === 0 && (
                <div className="text-center py-12">
                  <Building2 className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-xl font-medium text-gray-900 mb-2">Nuk u gjetën kompani</h3>
                  <p className="text-gray-600">Provoni të ndryshoni kriteret e kërkimit.</p>
                </div>
              )}
            </>
          )}
        </div>
      </section>

      {/* Modals */}
      <CleaningOptionModal
        isOpen={showCleaningModal}
        onClose={() => setShowCleaningModal(false)}
        onSelectOption={handleCleaningOptionSelect}
        companyName={selectedCompanyName}
      />

      <ServiceRequestFormModal
        isOpen={showServiceRequestModal}
        onClose={() => setShowServiceRequestModal(false)}
        onSubmit={handleServiceRequestSubmit}
        companyName={selectedCompanyName}
        companyId={selectedCompanyId || ''}
      />

      {/* Trusted Pros Section - Thumbtack Style */}
      <section className="py-16 bg-white border-t border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-4 text-center">
            Profesionistë të besueshëm, nëpër të gjithë Kosovën.
          </h2>
          <p className="text-center text-gray-600 mb-8">
            Mos u shqetësoni për gjetjen e një profesionisti — ne mbulojmë çdo qytet në Kosovë.
          </p>
          <div className="flex flex-wrap justify-center gap-4 text-gray-600">
            {cities.slice(0, 10).map(city => (
              <span key={city.id} className="px-4 py-2 bg-gray-50 rounded-full hover:bg-gray-100 transition-colors cursor-pointer">
                {city.name}
              </span>
            ))}
            {cities.length > 10 && (
              <span className="px-4 py-2 bg-gray-50 rounded-full text-gray-500">
                +{cities.length - 10} qytete të tjera
              </span>
            )}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center mb-4">
                <Building2 className="h-8 w-8 text-blue-400" />
                <h3 className="ml-2 text-xl font-bold">Pastro.com</h3>
              </div>
              <p className="text-gray-400 mb-4">
                Lidhja e klientëve me shërbime profesionale pastrimi nëpër Kosovë.
              </p>
              <div className="flex items-center space-x-2">
                <Shield className="h-5 w-5 text-blue-400" />
                <span className="text-sm text-gray-400">Garantia Pastro.com</span>
              </div>
            </div>
            <div>
              <h4 className="text-lg font-semibold mb-4">Klientët</h4>
              <ul className="space-y-2 text-gray-400">
                <li><a href="/" className="hover:text-white transition-colors">Si të përdoret Pastro.com</a></li>
                <li><a href="/services" className="hover:text-white transition-colors">Shërbimet pranë meje</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Vlerësime të kostos</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Qendra e burimeve për shtëpinë</a></li>
              </ul>
            </div>
            <div>
              <h4 className="text-lg font-semibold mb-4">Profesionistët</h4>
              <ul className="space-y-2 text-gray-400">
                <li><a href="/register" className="hover:text-white transition-colors">Pastro.com për profesionistë</a></li>
                <li><a href="/register" className="hover:text-white transition-colors">Regjistrohu si profesionist</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Komuniteti</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Burime për profesionistët</a></li>
              </ul>
            </div>
            <div>
              <h4 className="text-lg font-semibold mb-4">Mbështetje</h4>
              <ul className="space-y-2 text-gray-400">
                <li><a href="#" className="hover:text-white transition-colors">Ndihmë</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Siguria</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Kushtet e Përdorimit</a></li>
                <li><a href="#" className="hover:text-white transition-colors">Politika e Privatësisë</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
            <p>&copy; 2024 Pastro.com. Të gjitha të drejtat e rezervuara.</p>
            <p className="mt-2 text-sm">Garantia Pastro.com</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
