'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import Header from '@/components/layout/Header'
import Footer from '@/components/common/Footer'
import { Inbox, CheckCircle, XCircle, Clock, AlertCircle, ChevronLeft } from 'lucide-react'

interface ServiceRequest {
  id: string
  clientName: string
  clientEmail: string
  clientPhone: string
  serviceType: string
  serviceOption: string
  preferredDate?: string
  preferredTime?: string
  address?: string
  message?: string
  status: string
  createdAt: string
  fromLocalStorage?: boolean
}

export default function CompanyRequestsPage() {
  const router = useRouter()
  const [requests, setRequests] = useState<ServiceRequest[]>([])
  const [filteredRequests, setFilteredRequests] = useState<ServiceRequest[]>([])
  const [currentFilter, setCurrentFilter] = useState<string>('all')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadRequests()
  }, [])

  useEffect(() => {
    filterRequests(currentFilter)
  }, [requests, currentFilter])

  const loadRequests = async () => {
    try {
      // Try to get company ID from currentUser
      let companyId: string | null = null
      if (typeof window !== 'undefined') {
        const currentUser = localStorage.getItem('currentUser')
        if (currentUser) {
          try {
            const user = JSON.parse(currentUser)
            if (user.companyName || user.company) {
              const companies = JSON.parse(localStorage.getItem('pastroCompanies') || '[]')
              const userCompany = companies.find((c: any) => 
                c.name === user.companyName || c.id === user.company || c.email === user.email
              )
              if (userCompany) {
                companyId = userCompany.id
              }
            }
          } catch (e) {
            console.error('Error parsing currentUser:', e)
          }
        }
      }

      // Try API first
      let apiBase = typeof window !== 'undefined' && window.location.protocol === 'file:' 
        ? 'http://localhost:3000' 
        : ''

      if (!apiBase && typeof window !== 'undefined') {
        apiBase = window.location.origin
      }

      if (apiBase && companyId) {
        try {
          const response = await fetch(`${apiBase}/api/service-requests?companyId=${companyId}`, {
            method: 'GET',
            mode: 'cors',
            credentials: 'omit'
          })

          if (response.ok) {
            const data = await response.json()
            setRequests(data.requests || [])
            setLoading(false)
            return
          }
        } catch (error) {
          console.warn('API fetch failed, using localStorage:', error)
        }
      }

      // Fallback to localStorage
      if (typeof window !== 'undefined') {
        const localRequests = JSON.parse(localStorage.getItem('localServiceRequests') || '[]')
        // Filter by company if we have company info
        const filtered = companyId 
          ? localRequests.filter((r: ServiceRequest) => r.id?.includes(companyId))
          : localRequests
        setRequests(filtered)
      }
    } catch (error) {
      console.error('Error loading requests:', error)
    } finally {
      setLoading(false)
    }
  }

  const filterRequests = (filter: string) => {
    setCurrentFilter(filter)
    if (filter === 'all') {
      setFilteredRequests(requests)
    } else {
      setFilteredRequests(requests.filter(r => r.status === filter))
    }
  }

  const updateRequestStatus = async (requestId: string, status: string) => {
    try {
      let apiBase = typeof window !== 'undefined' && window.location.protocol === 'file:' 
        ? 'http://localhost:3000' 
        : ''

      if (!apiBase && typeof window !== 'undefined') {
        apiBase = window.location.origin
      }

      if (apiBase) {
        try {
          const response = await fetch(`${apiBase}/api/service-requests/${requestId}/status`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status }),
            mode: 'cors',
            credentials: 'omit'
          })

          if (response.ok) {
            setRequests(prev => prev.map(r => 
              r.id === requestId ? { ...r, status } : r
            ))
            alert(`Statusi u përditësua me sukses!`)
            return
          }
        } catch (error) {
          console.warn('API update failed, updating locally:', error)
        }
      }

      // Fallback to localStorage
      if (typeof window !== 'undefined') {
        const localRequests = JSON.parse(localStorage.getItem('localServiceRequests') || '[]')
        const updated = localRequests.map((r: ServiceRequest) => 
          r.id === requestId ? { ...r, status } : r
        )
        localStorage.setItem('localServiceRequests', JSON.stringify(updated))
        setRequests(prev => prev.map(r => 
          r.id === requestId ? { ...r, status } : r
        ))
        alert(`Statusi u përditësua lokal. Do të ruhet në databazë kur serveri të jetë i disponueshëm.`)
      }
    } catch (error) {
      console.error('Error updating request status:', error)
      alert('Ndodhi një gabim gjatë përditësimit të statusit')
    }
  }

  const getStatusBadge = (status: string) => {
    const badges: { [key: string]: { bg: string; text: string; icon: any } } = {
      PENDING: { bg: 'bg-yellow-100', text: 'text-yellow-800', icon: Clock },
      ACCEPTED: { bg: 'bg-green-100', text: 'text-green-800', icon: CheckCircle },
      REJECTED: { bg: 'bg-red-100', text: 'text-red-800', icon: XCircle },
      COMPLETED: { bg: 'bg-blue-100', text: 'text-blue-800', icon: CheckCircle },
      IN_PROGRESS: { bg: 'bg-purple-100', text: 'text-purple-800', icon: AlertCircle }
    }

    const badge = badges[status] || badges.PENDING
    const Icon = badge.icon

    return (
      <span className={`${badge.bg} ${badge.text} px-3 py-1 rounded-full text-sm font-medium flex items-center gap-1`}>
        <Icon className="w-4 h-4" />
        {status === 'PENDING' ? 'Në pritje' :
         status === 'ACCEPTED' ? 'Të pranuara' :
         status === 'REJECTED' ? 'Të refuzuara' :
         status === 'COMPLETED' ? 'Të përfunduara' :
         status === 'IN_PROGRESS' ? 'Në proces' : status}
      </span>
    )
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50">
        <Header />
        <div className="flex items-center justify-center min-h-[60vh]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Duke ngarkuar kërkesat...</p>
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
          <h2 className="text-3xl font-bold text-gray-900 mb-2">Kërkesat e Shërbimit</h2>
          <p className="text-gray-600">Menaxho kërkesat e klientëve për shërbimet tuaja</p>
        </div>

        {/* Filters */}
        <div className="bg-white rounded-lg shadow-md p-4 mb-6">
          <div className="flex flex-wrap gap-4 items-center">
            <label className="text-sm font-medium text-gray-700">Filtro sipas statusit:</label>
            {['all', 'PENDING', 'ACCEPTED', 'REJECTED', 'COMPLETED'].map(filter => (
              <button
                key={filter}
                onClick={() => filterRequests(filter)}
                className={`px-4 py-2 rounded-lg transition-colors ${
                  currentFilter === filter
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                {filter === 'all' ? 'Të gjitha' :
                 filter === 'PENDING' ? 'Në pritje' :
                 filter === 'ACCEPTED' ? 'Të pranuara' :
                 filter === 'REJECTED' ? 'Të refuzuara' : 'Të përfunduara'}
              </button>
            ))}
          </div>
        </div>

        {/* Requests List */}
        <div className="space-y-4">
          {filteredRequests.length === 0 ? (
            <div className="text-center py-12 bg-white rounded-lg shadow-md">
              <Inbox className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <p className="text-xl font-semibold text-gray-900 mb-2">Nuk ka kërkesa</p>
              <p className="text-gray-600">Nuk ka kërkesa për shërbime në këtë moment.</p>
            </div>
          ) : (
            filteredRequests.map(request => (
              <div key={request.id} className="bg-white rounded-lg shadow-md p-6">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex-1">
                    <div className="flex items-center gap-4 mb-2">
                      <h3 className="text-xl font-bold text-gray-900">{request.clientName}</h3>
                      {getStatusBadge(request.status)}
                      {request.fromLocalStorage && (
                        <span className="bg-orange-100 text-orange-800 px-2 py-1 rounded text-xs">
                          Lokal
                        </span>
                      )}
                    </div>
                    <p className="text-gray-600 mb-1">Email: {request.clientEmail}</p>
                    <p className="text-gray-600 mb-1">Telefon: {request.clientPhone}</p>
                    <p className="text-gray-600 mb-1">Shërbimi: {request.serviceType}</p>
                    <p className="text-gray-600 mb-1">Opsioni: {request.serviceOption}</p>
                    {request.preferredDate && (
                      <p className="text-gray-600 mb-1">Data e preferuar: {request.preferredDate}</p>
                    )}
                    {request.address && (
                      <p className="text-gray-600 mb-1">Adresa: {request.address}</p>
                    )}
                    {request.message && (
                      <p className="text-gray-600 mt-2">Mesazh: {request.message}</p>
                    )}
                    <p className="text-sm text-gray-500 mt-2">
                      Data: {new Date(request.createdAt).toLocaleString('sq-AL')}
                    </p>
                  </div>
                  {request.status === 'PENDING' && (
                    <div className="flex gap-2">
                      <button
                        onClick={() => updateRequestStatus(request.id, 'ACCEPTED')}
                        className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 flex items-center"
                      >
                        <CheckCircle className="w-4 h-4 mr-2" />
                        Pranoj
                      </button>
                      <button
                        onClick={() => updateRequestStatus(request.id, 'REJECTED')}
                        className="bg-red-600 text-white px-4 py-2 rounded-lg hover:bg-red-700 flex items-center"
                      >
                        <XCircle className="w-4 h-4 mr-2" />
                        Refuzoj
                      </button>
                    </div>
                  )}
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


