'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Building2, Eye, EyeOff } from 'lucide-react'

export default function SignInPage() {
  const router = useRouter()
  const [formData, setFormData] = useState({
    email: '',
    password: ''
  })
  const [showPassword, setShowPassword] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      let apiBase = typeof window !== 'undefined' && window.location.protocol === 'file:' 
        ? 'http://localhost:3000' 
        : ''

      if (!apiBase && typeof window !== 'undefined') {
        apiBase = window.location.origin
      }

      // Try API first
      if (apiBase) {
        for (const port of ['3000', '3001']) {
          try {
            const base = `http://localhost:${port}`
            const response = await fetch(`${base}/api/auth/login`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                email: formData.email,
                password: formData.password
              }),
              mode: 'cors',
              credentials: 'omit'
            })

            if (response.ok) {
              const loginData = await response.json()
              
              if (typeof window !== 'undefined') {
                const userForStorage = {
                  id: loginData.user?.id || `user_${Date.now()}`,
                  email: loginData.user?.email || formData.email,
                  firstName: loginData.user?.firstName || '',
                  lastName: loginData.user?.lastName || '',
                  fullName: loginData.user?.fullName || loginData.user?.firstName && loginData.user?.lastName 
                    ? `${loginData.user.firstName} ${loginData.user.lastName}` 
                    : loginData.user?.firstName || loginData.user?.lastName || 'Përdorues',
                  role: loginData.user?.role || 'USER',
                  companyName: loginData.user?.company?.name || loginData.user?.companyName || ''
                }
                localStorage.setItem('currentUser', JSON.stringify(userForStorage))
              }

              alert('Kyçja u krye me sukses!')
              router.push('/')
              return
            } else if (response.status === 401) {
              const errorData = await response.json()
              throw new Error(errorData.error || 'Kredencialet janë të pavlefshme')
            }
          } catch (portError: any) {
            if (port === '3001') {
              // Last port, try localStorage fallback
              break
            }
            continue
          }
        }
      }

      // Fallback to localStorage
      if (typeof window !== 'undefined') {
        const registeredUsers = JSON.parse(localStorage.getItem('registeredUsers') || '[]')
        const user = registeredUsers.find((u: any) => 
          u.email === formData.email && u.password === formData.password
        )

        if (user) {
          const userForStorage = {
            id: user.id || `user_${Date.now()}`,
            email: user.email,
            firstName: user.firstName || '',
            lastName: user.lastName || '',
            fullName: user.fullName || (user.firstName && user.lastName ? `${user.firstName} ${user.lastName}` : user.firstName || user.lastName || 'Përdorues'),
            role: user.role || 'USER',
            companyName: user.companyName || ''
          }
          localStorage.setItem('currentUser', JSON.stringify(userForStorage))
          alert('Kyçja u krye me sukses!')
          router.push('/')
          return
        }

        // Check pastroCompanies for company login
        const companies = JSON.parse(localStorage.getItem('pastroCompanies') || '[]')
        const company = companies.find((c: any) => 
          c.email === formData.email && c.password === formData.password
        )

        if (company) {
          const userForStorage = {
            id: company.id || `company_${Date.now()}`,
            email: company.email,
            name: company.name,
            companyName: company.name,
            role: 'COMPANY'
          }
          localStorage.setItem('currentUser', JSON.stringify(userForStorage))
          alert('Kyçja u krye me sukses!')
          router.push('/')
          return
        }
      }

      throw new Error('Kredencialet janë të pavlefshme. Email-i ose fjalëkalimi që keni shkruar nuk është i saktë.')
    } catch (err: any) {
      setError(err.message || 'Ndodhi një gabim gjatë kyçjes')
    } finally {
      setLoading(false)
    }
  }

  const handleSocialLogin = (provider: 'google' | 'facebook' | 'apple') => {
    if (typeof window !== 'undefined') {
      const apiBase = window.location.origin || 'http://localhost:3000'
      window.location.href = `${apiBase}/api/auth/${provider}`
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
            Kyçu
          </h2>
          <p className="text-sm text-gray-600">
            Nuk keni llogari? <Link href="/auth/signup" className="text-blue-600 hover:text-blue-700 font-medium">Krijo llogari</Link>
          </p>
        </div>

        {/* Social Login Buttons */}
        <div className="bg-white p-6 space-y-4">
          <div className="grid grid-cols-3 gap-3">
            <button
              type="button"
              onClick={() => handleSocialLogin('google')}
              className="flex flex-col items-center justify-center p-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              title="Identifikohu me Google"
            >
              <svg className="w-6 h-6" viewBox="0 0 24 24">
                <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
              </svg>
            </button>
            <button
              type="button"
              onClick={() => handleSocialLogin('facebook')}
              className="flex flex-col items-center justify-center p-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              title="Identifikohu me Facebook"
            >
              <svg className="w-6 h-6" fill="#1877F2" viewBox="0 0 24 24">
                <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
              </svg>
            </button>
            <button
              type="button"
              onClick={() => handleSocialLogin('apple')}
              className="flex flex-col items-center justify-center p-3 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              title="Identifikohu me Apple"
            >
              <svg className="w-6 h-6" fill="#000000" viewBox="0 0 24 24">
                <path d="M17.05 20.28c-.98.95-2.05.88-3.08.4-1.09-.5-2.08-.48-3.24 0-1.44.62-2.2.44-3.06-.4C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01-.01zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z"/>
              </svg>
            </button>
          </div>

          <div className="relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-300"></div>
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-white text-gray-500">Ose</span>
            </div>
          </div>
        </div>

        {/* Login Form */}
        <form onSubmit={handleSubmit} className="bg-white p-6 space-y-4 rounded-b-lg">
          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg text-sm">
              {error}
            </div>
          )}

          <div>
            <input
              type="email"
              required
              autoComplete="email"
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
              autoComplete="current-password"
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

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-6 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Duke kyçur...' : 'Kyçu'}
          </button>

          <div className="text-center text-sm text-gray-600">
            Nuk keni llogari? <Link href="/auth/signup" className="text-blue-600 hover:underline">Krijo llogari</Link>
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
