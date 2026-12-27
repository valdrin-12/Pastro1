'use client'

import { useState, useEffect } from 'react'
import { X } from 'lucide-react'

interface ServiceRequestFormModalProps {
  isOpen: boolean
  onClose: () => void
  onSubmit: (data: ServiceRequestData) => void
  companyName?: string
  companyId?: string
}

export interface ServiceRequestData {
  companyId: string
  serviceType: 'ONE_TIME' | 'RECURRING'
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

export default function ServiceRequestFormModal({
  isOpen,
  onClose,
  onSubmit,
  companyName,
  companyId
}: ServiceRequestFormModalProps) {
  const [formData, setFormData] = useState<ServiceRequestData>({
    companyId: companyId || '',
    serviceType: 'ONE_TIME',
    address: '',
    city: '',
    clientName: '',
    clientEmail: '',
    clientPhone: ''
  })
  const [isSubmitting, setIsSubmitting] = useState(false)

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
      // Pre-fill user data if logged in
      if (typeof window !== 'undefined') {
        const currentUser = localStorage.getItem('currentUser')
        if (currentUser) {
          try {
            const user = JSON.parse(currentUser)
            setFormData(prev => ({
              ...prev,
              clientName: user.fullName || `${user.firstName || ''} ${user.lastName || ''}`.trim() || user.name || '',
              clientEmail: user.email || ''
            }))
          } catch (e) {
            console.error('Error parsing currentUser:', e)
          }
        }
      }
    } else {
      document.body.style.overflow = 'unset'
      // Reset form when closing
      setFormData({
        companyId: companyId || '',
        serviceType: 'ONE_TIME',
        address: '',
        city: '',
        clientName: '',
        clientEmail: '',
        clientPhone: ''
      })
    }
    return () => {
      document.body.style.overflow = 'unset'
    }
  }, [isOpen, companyId])

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)

    try {
      await onSubmit(formData)
      onClose()
    } catch (error) {
      console.error('Error submitting service request:', error)
      alert('Ndodhi një gabim. Ju lutemi provoni përsëri.')
    } finally {
      setIsSubmitting(false)
    }
  }

  if (!isOpen) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-md max-w-4xl w-full mx-4 max-h-[90vh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Fixed Header */}
        <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 rounded-t-2xl flex items-center justify-between z-10">
          <h2 className="text-2xl font-bold text-gray-900">
            Dërgo Kërkesë për Shërbim
            {companyName && <span className="text-blue-600"> - {companyName}</span>}
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X className="h-6 w-6" />
          </button>
        </div>

        {/* Scrollable Content */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-6 py-5">
          <div className="space-y-4">
            {/* Service Type */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Lloji i Shërbimit *
              </label>
              <select
                name="serviceType"
                value={formData.serviceType}
                onChange={handleChange}
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="ONE_TIME">Shërbim vetëm një ditë</option>
                <option value="RECURRING">Shërbim mujor/javor/ditor</option>
              </select>
            </div>

            {/* Preferred Date */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Data e Preferuar
              </label>
              <input
                type="date"
                name="preferredDate"
                value={formData.preferredDate}
                onChange={handleChange}
                min={new Date().toISOString().split('T')[0]}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {/* Preferred Time */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Ora e Preferuar
              </label>
              <input
                type="time"
                name="preferredTime"
                value={formData.preferredTime}
                onChange={handleChange}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {/* Address */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Adresa e Plotë *
              </label>
              <input
                type="text"
                name="address"
                value={formData.address}
                onChange={handleChange}
                required
                placeholder="Shkruani adresën e plotë"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {/* City */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Qyteti *
              </label>
              <input
                type="text"
                name="city"
                value={formData.city}
                onChange={handleChange}
                required
                placeholder="Shkruani qytetin"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {/* Number of Rooms */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Numri i Dhomave/Zonave
              </label>
              <input
                type="number"
                name="numberOfRooms"
                value={formData.numberOfRooms || ''}
                onChange={handleChange}
                min="1"
                placeholder="P.sh. 3"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {/* Service Details */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Detaje të Shërbimit
              </label>
              <textarea
                name="serviceDetails"
                value={formData.serviceDetails}
                onChange={handleChange}
                rows={3}
                placeholder="Përshkruani detajet e shërbimit që dëshironi"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {/* Special Notes */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Komente të Veçanta
              </label>
              <textarea
                name="specialNotes"
                value={formData.specialNotes}
                onChange={handleChange}
                rows={3}
                placeholder="Çdo informacion tjetër që dëshironi të përmendni"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {/* Client Name */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Emri i Klientit *
              </label>
              <input
                type="text"
                name="clientName"
                value={formData.clientName}
                onChange={handleChange}
                required
                placeholder="Emri juaj"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {/* Client Email */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Email i Klientit *
              </label>
              <input
                type="email"
                name="clientEmail"
                value={formData.clientEmail}
                onChange={handleChange}
                required
                placeholder="email@example.com"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {/* Client Phone */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Telefoni i Klientit *
              </label>
              <input
                type="tel"
                name="clientPhone"
                value={formData.clientPhone}
                onChange={handleChange}
                required
                placeholder="+383 XX XXX XXX"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>

          {/* Fixed Footer - Inside form for proper submit behavior */}
          <div className="sticky bottom-0 bg-white border-t border-gray-200 px-6 py-4 rounded-b-2xl flex items-center justify-end space-x-4 -mx-6 -mb-5 mt-5">
            <button
              type="button"
              onClick={onClose}
              className="px-6 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Anulo
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? 'Duke dërguar...' : 'Dërgo Kërkesën'}
            </button>
          </div>
        </form>
      </div>

      <style jsx>{`
        .overflow-y-auto::-webkit-scrollbar {
          width: 8px;
        }
        .overflow-y-auto::-webkit-scrollbar-track {
          background: #f1f1f1;
          border-radius: 4px;
        }
        .overflow-y-auto::-webkit-scrollbar-thumb {
          background: #888;
          border-radius: 4px;
        }
        .overflow-y-auto::-webkit-scrollbar-thumb:hover {
          background: #555;
        }
      `}</style>
    </div>
  )
}


