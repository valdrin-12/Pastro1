'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Header from '@/components/layout/Header'
import Footer from '@/components/common/Footer'
import CompanyCard from '@/components/company/CompanyCard'
import CleaningOptionModal from '@/components/modals/CleaningOptionModal'
import ServiceRequestFormModal, { ServiceRequestData } from '@/components/modals/ServiceRequestFormModal'
import { Building2 } from 'lucide-react'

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

export default function OfficeCleaningPage() {
  const router = useRouter()
  const [companies, setCompanies] = useState<Company[]>([])
  const [loading, setLoading] = useState(true)
  const [showCleaningModal, setShowCleaningModal] = useState(false)
  const [showServiceRequestModal, setShowServiceRequestModal] = useState(false)
  const [selectedCompanyId, setSelectedCompanyId] = useState<string | null>(null)
  const [selectedCompanyName, setSelectedCompanyName] = useState<string>('')

  useEffect(() => {
    loadCompanies()
  }, [])

  const loadCompanies = async () => {
    try {
      // Try API first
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
            // Filter companies that offer office cleaning service
            const officeCompanies = (data.companies || []).filter((c: Company) => {
              if (!c.services) return false
              return c.services.some((s: any) => {
                const serviceName = typeof s === 'string' ? s : s.name || s.service?.name
                return serviceName && serviceName.toLowerCase().includes('zyr')
              })
            })
            setCompanies(officeCompanies)
            setLoading(false)
            return
          }
        } catch (error) {
          console.warn('API fetch failed, using localStorage:', error)
        }
      }

      // Fallback to localStorage
      if (typeof window !== 'undefined') {
        const storedCompanies = JSON.parse(localStorage.getItem('pastroCompanies') || '[]')
        const approvedCompanies = storedCompanies.filter((c: any) => 
          (c.status === 'approved' || !c.status) &&
          c.services && Array.isArray(c.services) &&
          c.services.some((s: any) => {
            const serviceName = typeof s === 'string' ? s : s.name
            return serviceName && serviceName.toLowerCase().includes('zyr')
          })
        )
        setCompanies(approvedCompanies)
      }
    } catch (error) {
      console.error('Error loading companies:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleCompanyClick = (companyId: string) => {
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

      if (isAdmin || isCompany) {
        localStorage.setItem('viewingCompanyId', companyId)
        router.push(`/company/${companyId}`)
        return
      }

      const company = companies.find(c => c.id === companyId)
      setSelectedCompanyId(companyId)
      setSelectedCompanyName(company?.name || '')
      setShowCleaningModal(true)
    }
  }

  const handleCleaningOptionSelect = (option: 'one-time' | 'recurring') => {
    setShowCleaningModal(false)
    
    if (option === 'one-time') {
      setShowServiceRequestModal(true)
    } else {
      if (selectedCompanyId) {
        localStorage.setItem('viewingCompanyId', selectedCompanyId)
        localStorage.setItem('selectedCleaningOption', 'recurring')
        router.push(`/company/${selectedCompanyId}`)
      }
    }
  }

  const handleServiceRequestSubmit = async (data: ServiceRequestData) => {
    try {
      let apiBase = typeof window !== 'undefined' && window.location.protocol === 'file:' 
        ? 'http://localhost:3000' 
        : ''

      if (!apiBase && typeof window !== 'undefined') {
        apiBase = window.location.origin
      }

      let success = false
      for (const port of ['3000', '3001']) {
        try {
          const base = `http://localhost:${port}`
          const controller = new AbortController()
          const timeoutId = setTimeout(() => controller.abort(), 5000)

          const response = await fetch(`${base}/api/service-requests`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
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

      {/* Hero Section */}
      <section className="py-20 bg-gradient-to-r from-orange-500 to-orange-600 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <Building2 className="h-16 w-16 mx-auto mb-6" />
          <h1 className="text-4xl md:text-6xl font-bold mb-6">Pastrimi i Zyrës</h1>
          <p className="text-xl md:text-2xl max-w-3xl mx-auto">
            Shërbime profesionale pastrimi për zyrat tuaja. Ne ofrojmë pastrim të thellë dhe mirëmbajtje të rregullt.
          </p>
        </div>
      </section>

      {/* Companies Section */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-8 text-center">
            {loading ? 'Duke ngarkuar...' : `${companies.length} Kompani të Gjetura`}
          </h2>
          
          {loading ? (
            <div className="text-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
              <p className="mt-4 text-gray-600">Duke ngarkuar kompanitë...</p>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
                {companies.map(company => (
                  <div key={company.id} className="h-full">
                    <CompanyCard
                      company={company}
                      onViewDetails={handleCompanyClick}
                    />
                  </div>
                ))}
              </div>
              
              {companies.length === 0 && (
                <div className="text-center py-12">
                  <Building2 className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-xl font-medium text-gray-900 mb-2">Nuk u gjetën kompani</h3>
                  <p className="text-gray-600">Nuk ka kompani që ofrojnë këtë shërbim për momentin.</p>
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

      <Footer />
    </div>
  )
}

