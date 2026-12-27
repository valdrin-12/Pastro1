'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import Link from 'next/link'
import { Eye, EyeOff } from 'lucide-react'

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

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
    setError('')
  }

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
            
            router.push('/')
          }
        }
      } else {
        throw new Error('Nuk mund të ndryshohet në internet')
      }
    } catch (err: any) {
      setError(err.message || 'Ndodhi një gabim gjatë regjistrimit')
    } finally {
      setLoading(false)
    }
  }

  const passwordStrength = formData.password ? (
    formData.password.length >= 8 ? 'strong' : 'weak'
  ) : 'none'

  return (
    <div className="min-h-screen bg-white dark:bg-black flex items-center justify-center py-12 px-4">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-semibold text-black dark:text-white mb-2">Krijo llogari</h1>
          <p className="text-gray-600 dark:text-gray-400">Hyni në shërbimete e pastrimit</p>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
            <p className="text-sm text-red-700 dark:text-red-400">{error}</p>
          </div>
        )}

        {/* Sign Up Form */}
        <form onSubmit={handleSubmit} className="space-y-4 mb-6">
          <div className="grid grid-cols-2 gap-2">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Emri
              </label>
              <input
                type="text"
                name="firstName"
                value={formData.firstName}
                onChange={handleChange}
                placeholder="Emri"
                required
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-black dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Mbiemri
              </label>
              <input
                type="text"
                name="lastName"
                value={formData.lastName}
                onChange={handleChange}
                placeholder="Mbiemri"
                required
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-black dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Email
            </label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="emri@shembull.com"
              required
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-black dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
              Fjalëkalimi
            </label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="••••••••"
                required
                className="w-full px-3 py-2 pr-10 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-900 text-black dark:text-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-1/2 -translate-y-1/2"
              >
                {showPassword ? <EyeOff className="w-4 h-4 text-gray-600" /> : <Eye className="w-4 h-4 text-gray-600" />}
              </button>
            </div>
          </div>

          <div className="flex items-start gap-2">
            <input
              type="checkbox"
              id="terms"
              checked={acceptedTerms}
              onChange={(e) => setAcceptedTerms(e.target.checked)}
              className="w-4 h-4 mt-1 rounded border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-900 text-blue-500 focus:ring-blue-500 cursor-pointer"
            />
            <label htmlFor="terms" className="text-xs text-gray-600 dark:text-gray-400 cursor-pointer">
              Unë pranoj <Link href="/terms" className="text-blue-600 hover:underline">Termat</Link> dhe{' '}
              <Link href="/privacy" className="text-blue-600 hover:underline">Politikën</Link>
            </label>
          </div>

          <button
            type="submit"
            disabled={loading || !acceptedTerms}
            className="w-full py-2 mt-4 bg-blue-600 hover:bg-blue-700 text-white font-medium rounded-lg transition-colors disabled:opacity-50 text-sm"
          >
            {loading ? 'Duke regjistruar...' : 'Krijo llogari'}
          </button>
        </form>

        {/* Sign In Link */}
        <div className="text-center">
          <p className="text-gray-600 dark:text-gray-400 text-sm">
            Keni llogari?{' '}
            <Link href="/auth/signin" className="text-blue-600 dark:text-blue-400 font-medium hover:underline">
              Kyçu tani
            </Link>
          </p>
        </div>
      </div>
    </div>
  )
}
