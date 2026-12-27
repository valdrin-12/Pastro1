'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Building2, Eye, EyeOff } from 'lucide-react'

export default function SignUpPage() {
  const router = useRouter()
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: ''
  })
  const [showPassword, setShowPassword] = useState(false)
  const [acceptedTerms, setAcceptedTerms] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')

    if (!acceptedTerms) {
      setError('Ju lutemi pranoni Termet dhe kushtet dhe Politika e privatësisë')
      return
    }

    setLoading(true)

    try {
      let apiBase = typeof window !== 'undefined' && window.location.protocol === 'file:' 
        ? 'http://localhost:3000' 
        : ''

      if (!apiBase && typeof window !== 'undefined') {
        apiBase = window.location.origin
      }

      if (apiBase) {
        try {
          const response = await fetch(`${apiBase}/api/auth/register-user`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              firstName: formData.firstName,
              lastName: formData.lastName,
              email: formData.email,
              password: formData.password
            }),
            mode: 'cors',
            credentials: 'omit'
          })

          if (response.ok) {
            const data = await response.json()
            
            // Save to localStorage
            if (typeof window !== 'undefined') {
              const userForStorage = {
                id: data.user?.id || `user_${Date.now()}`,
                email: formData.email,
                firstName: formData.firstName,
                lastName: formData.lastName,
                fullName: `${formData.firstName} ${formData.lastName}`,
                role: 'USER'
              }
              localStorage.setItem('currentUser', JSON.stringify(userForStorage))
              
              const registeredUsers = JSON.parse(localStorage.getItem('registeredUsers') || '[]')
              registeredUsers.push(userForStorage)
              localStorage.setItem('registeredUsers', JSON.stringify(registeredUsers))
            }

            alert('Llogaria u krijua me sukses!')
            router.push('/')
          } else {
            const errorData = await response.json()
            throw new Error(errorData.error || 'Regjistrimi dështoi')
          }
        } catch (apiError: any) {
          console.warn('API registration failed, saving locally:', apiError)
          
          // Fallback to localStorage
          if (typeof window !== 'undefined') {
            const userForStorage = {
              id: `user_${Date.now()}`,
              email: formData.email,
              firstName: formData.firstName,
              lastName: formData.lastName,
              fullName: `${formData.firstName} ${formData.lastName}`,
              role: 'USER'
            }
            localStorage.setItem('currentUser', JSON.stringify(userForStorage))
            
            const registeredUsers = JSON.parse(localStorage.getItem('registeredUsers') || '[]')
            registeredUsers.push(userForStorage)
            localStorage.setItem('registeredUsers', JSON.stringify(registeredUsers))
            
            alert('Llogaria u krijua lokal. Do të ruhet në databazë kur serveri të jetë i disponueshëm.')
            router.push('/')
          }
        }
      } else {
        // Fallback to localStorage
        if (typeof window !== 'undefined') {
          const userForStorage = {
            id: `user_${Date.now()}`,
            email: formData.email,
            firstName: formData.firstName,
            lastName: formData.lastName,
            fullName: `${formData.firstName} ${formData.lastName}`,
            role: 'USER'
          }
          localStorage.setItem('currentUser', JSON.stringify(userForStorage))
          
          const registeredUsers = JSON.parse(localStorage.getItem('registeredUsers') || '[]')
          registeredUsers.push(userForStorage)
          localStorage.setItem('registeredUsers', JSON.stringify(registeredUsers))
          
          alert('Llogaria u krijua lokal. Do të ruhet në databazë kur serveri të jetë i disponueshëm.')
          router.push('/')
        }
      }
    } catch (err: any) {
      setError(err.message || 'Ndodhi një gabim gjatë regjistrimit')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-blue-100 flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md w-full">
        {/* Header Section */}
        <div className="bg-gradient-to-r from-blue-100 to-blue-200 rounded-t-lg p-8 text-center">
          <div className="flex justify-center mb-4">
            <Building2 className="w-16 h-16 text-blue-600" />
          </div>
          <h2 className="text-3xl font-bold text-gray-900 mb-3">
            Krijo Llogari
          </h2>
          <p className="text-sm text-gray-600">
            Tashmë keni llogari? <Link href="/auth/signin" className="text-blue-600 hover:text-blue-700 font-medium">Hyr këtu</Link>
          </p>
        </div>

        {/* Registration Form */}
        <form onSubmit={handleSubmit} className="bg-white p-6 space-y-4 rounded-b-lg">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
              {error}
            </div>
          )}

          <div>
            <input
              type="text"
              required
              autoComplete="given-name"
              value={formData.firstName}
              onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
              placeholder="Emri"
            />
          </div>

          <div>
            <input
              type="text"
              required
              autoComplete="family-name"
              value={formData.lastName}
              onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
              placeholder="Mbiemri"
            />
          </div>

          <div>
            <input
              type="email"
              required
              autoComplete="off"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
              placeholder="Email"
            />
          </div>

          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              required
              minLength={6}
              autoComplete="new-password"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              className="w-full px-4 py-3 pr-12 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 bg-white"
              placeholder="Fjalëkalimi"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
            >
              {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
            </button>
          </div>

          <div className="flex items-start">
            <input
              type="checkbox"
              id="terms"
              checked={acceptedTerms}
              onChange={(e) => setAcceptedTerms(e.target.checked)}
              className="mt-1 mr-2 w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500 accent-blue-600"
            />
            <label htmlFor="terms" className="text-sm text-gray-700">
              Duke regjistruar një llogari, ju pranoni{' '}
              <Link href="/terms" className="text-blue-600 hover:underline">Termet dhe kushtet</Link>
              {' '}dhe{' '}
              <Link href="/privacy" className="text-blue-600 hover:underline">Politika e privatësisë</Link>
              {' '}*
            </label>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-6 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Duke regjistruar...' : 'Krijo Llogari'}
          </button>

          <div className="text-center text-sm text-gray-600">
            Posedoni një llogari? <Link href="/auth/signin" className="text-blue-600 hover:underline">Kyçu</Link>
          </div>

          <div className="text-center mt-4">
            <Link href="/" className="text-gray-600 hover:text-gray-800 flex items-center justify-center">
              <span className="mr-2">←</span> Kthehu në Kryefaqe
            </Link>
          </div>
        </form>
      </div>
    </div>
  )
}
