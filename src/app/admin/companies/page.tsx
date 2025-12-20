'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Header from '@/components/layout/Header'
import Footer from '@/components/common/Footer'
import { Building2, CheckCircle, XCircle, Clock, RefreshCw, Edit, ChevronLeft } from 'lucide-react'

interface Company {
  id: string
  name: string
  email?: string
  phone?: string
  status?: string
  cities?: string[]
  services?: any[]
}

export default function AdminCompaniesPage() {
  const router = useRouter()
  const [companies, setCompanies] = useState<Company[]>([])
  const [filteredCompanies, setFilteredCompanies] = useState<Company[]>([])
  const [currentFilter, setCurrentFilter] = useState<string>('pending')
  const [loading, setLoading] = useState(true)
  const [stats, setStats] = useState({ pending: 0, approved: 0, rejected: 0 })

  useEffect(() => {
    checkAdminAccess()
    loadCompanies()
  }, [])

  useEffect(() => {
    filterCompanies(currentFilter)
  }, [companies, currentFilter])

  const checkAdminAccess = () => {
    if (typeof window !== 'undefined') {
      const currentUser = localStorage.getItem('currentUser')
      if (!currentUser) {
        alert('Ju duhet të jeni admin për të hyrë në këtë faqe')
        router.push('/')
        return
      }

      try {
        const user = JSON.parse(currentUser)
        const isAdmin = user.role === 'admin' || user.email === 'admin@pastro.com' || user.id === 0
        if (!isAdmin) {
          alert('Ju nuk keni akses në këtë faqe')
          router.push('/')
        }
      } catch (e) {
        router.push('/')
      }
    }
  }

  const loadCompanies = async () => {
    try {
      let apiBase = typeof window !== 'undefined' && window.location.protocol === 'file:' 
        ? 'http://localhost:3000' 
        : ''

      if (!apiBase && typeof window !== 'undefined') {
        apiBase = window.location.origin
      }

      if (apiBase) {
        try {
          const response = await fetch(`${apiBase}/api/admin/companies`, {
            method: 'GET',
            mode: 'cors',
            credentials: 'omit',
            headers: {
              'Content-Type': 'application/json'
            }
          })

          if (response.ok) {
            const data = await response.json()
            setCompanies(data.companies || [])
            updateStats(data.companies || [])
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
        setCompanies(storedCompanies)
        updateStats(storedCompanies)
      }
    } catch (error) {
      console.error('Error loading companies:', error)
    } finally {
      setLoading(false)
    }
  }

  const updateStats = (companiesList: Company[]) => {
    const pending = companiesList.filter(c => (c.status || 'pending') === 'pending').length
    const approved = companiesList.filter(c => c.status === 'approved').length
    const rejected = companiesList.filter(c => c.status === 'rejected').length
    setStats({ pending, approved, rejected })
  }

  const filterCompanies = (filter: string) => {
    setCurrentFilter(filter)
    if (filter === 'all') {
      setFilteredCompanies(companies)
    } else {
      setFilteredCompanies(companies.filter(c => (c.status || 'pending') === filter))
    }
  }

  const updateCompanyStatus = async (companyId: string, status: 'APPROVED' | 'REJECTED') => {
    try {
      let apiBase = typeof window !== 'undefined' && window.location.protocol === 'file:' 
        ? 'http://localhost:3000' 
        : ''

      if (!apiBase && typeof window !== 'undefined') {
        apiBase = window.location.origin
      }

      if (apiBase) {
        try {
          const response = await fetch(`${apiBase}/api/admin/companies/${companyId}/status`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status }),
            mode: 'cors',
            credentials: 'omit'
          })

          if (response.ok) {
            // Update local state
            setCompanies(prev => prev.map(c => 
              c.id === companyId ? { ...c, status: status.toLowerCase() } : c
            ))
            updateStats(companies.map(c => 
              c.id === companyId ? { ...c, status: status.toLowerCase() } : c
            ))
            alert(`Kompania u ${status === 'APPROVED' ? 'miratua' : 'refuzua'} me sukses!`)
            return
          }
        } catch (error) {
          console.warn('API update failed, updating locally:', error)
        }
      }

      // Fallback to localStorage
      if (typeof window !== 'undefined') {
        const companies = JSON.parse(localStorage.getItem('pastroCompanies') || '[]')
        const updated = companies.map((c: Company) => 
          c.id === companyId ? { ...c, status: status.toLowerCase() } : c
        )
        localStorage.setItem('pastroCompanies', JSON.stringify(updated))
        setCompanies(updated)
        updateStats(updated)
        alert(`Kompania u ${status === 'APPROVED' ? 'miratua' : 'refuzua'} me sukses!`)
      }
    } catch (error) {
      console.error('Error updating company status:', error)
      alert('Ndodhi një gabim gjatë përditësimit të statusit')
    }
  }

  const editCompany = (companyId: string) => {
    router.push(`/admin/companies/edit?id=${companyId}`)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50">
        <Header />
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Duke ngarkuar kompanitë...</p>
          </div>
        </div>
        <Footer />
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50">
      <Header />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Mirato Kompanitë</h2>
          <p className="text-gray-600">Kontrolloni dhe miratoni kompanitë e regjistruara</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm mb-1">Në Pritje</p>
                <p className="text-3xl font-bold text-yellow-600">{stats.pending}</p>
              </div>
              <Clock className="h-12 w-12 text-yellow-400" />
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm mb-1">Të Miratuara</p>
                <p className="text-3xl font-bold text-green-600">{stats.approved}</p>
              </div>
              <CheckCircle className="h-12 w-12 text-green-400" />
            </div>
          </div>
          <div className="bg-white rounded-xl shadow-lg p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-600 text-sm mb-1">Të Refuzuara</p>
                <p className="text-3xl font-bold text-red-600">{stats.rejected}</p>
              </div>
              <XCircle className="h-12 w-12 text-red-400" />
            </div>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="bg-white rounded-xl shadow-lg p-4 mb-6">
          <div className="flex space-x-4">
            {['all', 'pending', 'approved', 'rejected'].map(filter => (
              <button
                key={filter}
                onClick={() => filterCompanies(filter)}
                className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                  currentFilter === filter
                    ? 'bg-blue-600 text-white'
                    : 'text-gray-700 hover:bg-gray-100'
                }`}
              >
                {filter === 'all' ? 'Të Gjitha' : 
                 filter === 'pending' ? 'Në Pritje' :
                 filter === 'approved' ? 'Të Miratuara' : 'Të Refuzuara'}
              </button>
            ))}
          </div>
        </div>

        {/* Companies List */}
        <div className="space-y-4">
          {filteredCompanies.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-xl shadow-lg">
              <Building2 className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-xl font-medium text-gray-900 mb-2">Nuk ka kompani</h3>
              <p className="text-gray-600">Nuk ka kompani për të shfaqur me këtë filtr.</p>
            </div>
          ) : (
            filteredCompanies.map(company => (
              <div key={company.id} className="bg-white rounded-xl shadow-lg p-6">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-4 mb-4">
                      <h3 className="text-xl font-bold text-gray-900">{company.name}</h3>
                      <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                        (company.status || 'pending') === 'pending'
                          ? 'bg-yellow-100 text-yellow-800'
                          : company.status === 'approved'
                          ? 'bg-green-100 text-green-800'
                          : 'bg-red-100 text-red-800'
                      }`}>
                        {(company.status || 'pending') === 'pending' ? 'Në Pritje' :
                         company.status === 'approved' ? 'Të Miratuara' : 'Të Refuzuara'}
                      </span>
                    </div>
                    {company.email && (
                      <p className="text-gray-600 mb-1">Email: {company.email}</p>
                    )}
                    {company.phone && (
                      <p className="text-gray-600 mb-1">Telefon: {company.phone}</p>
                    )}
                    {company.cities && company.cities.length > 0 && (
                      <p className="text-gray-600 mb-1">
                        Qytetet: {Array.isArray(company.cities) ? company.cities.join(', ') : company.cities}
                      </p>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => editCompany(company.id)}
                      className="bg-purple-600 text-white px-4 py-2 rounded-lg hover:bg-purple-700 flex items-center"
                    >
                      <Edit className="w-4 h-4 mr-2" />
                      Edito
                    </button>
                    {(company.status || 'pending') === 'pending' && (
                      <>
                        <button
                          onClick={() => updateCompanyStatus(company.id, 'APPROVED')}
                          className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 flex items-center"
                        >
                          <CheckCircle className="w-4 h-4 mr-2" />
                          Mirato
                        </button>
                        <button
                          onClick={() => updateCompanyStatus(company.id, 'REJECTED')}
                          className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 flex items-center"
                        >
                          <XCircle className="w-4 h-4 mr-2" />
                          Refuzo
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>

      <Footer />
    </div>
  )
}


