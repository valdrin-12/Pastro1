'use client'

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Menu, X, User as UserIcon, ChevronDown, Home, Building2, Sparkles, TreePine, FlaskConical, Car } from 'lucide-react'

interface CurrentUser {
  id: string
  email: string
  firstName?: string
  lastName?: string
  fullName?: string
  role: string
  companyName?: string
  activeProfile?: string
}

export default function Header() {
  const [currentUser, setCurrentUser] = useState<CurrentUser | null>(null)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const [userDropdownOpen, setUserDropdownOpen] = useState(false)
  const router = useRouter()

  useEffect(() => {
    // Load user from localStorage
    const loadUser = () => {
      if (typeof window !== 'undefined') {
        const userStr = localStorage.getItem('currentUser')
        if (userStr) {
          try {
            const user = JSON.parse(userStr)
            setCurrentUser(user)
          } catch (e) {
            console.error('Error parsing currentUser:', e)
          }
        }
      }
    }

    loadUser()

    // Listen for storage changes
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'currentUser') {
        loadUser()
      }
    }

    window.addEventListener('storage', handleStorageChange)
    return () => window.removeEventListener('storage', handleStorageChange)
  }, [])

  const handleSignOut = () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('currentUser')
      setCurrentUser(null)
      router.push('/')
    }
  }

  const handleManageCompany = () => {
    if (!currentUser) {
      router.push('/auth/signin')
      return
    }

    // Check if admin
    if (currentUser.role === 'admin' || currentUser.email === 'admin@pastro.com') {
      router.push('/admin/companies')
      return
    }

    // Kontrollo nëse useri ka kompani (nga companyName ose activeProfile)
    if (currentUser.companyName || currentUser.activeProfile === 'COMPANY') {
      // Ridrejto në faqen e editimit të kompanisë
      router.push('/company/edit')
      return
    }

    // Fallback: Find company for user në localStorage
    const storedCompanies = JSON.parse(localStorage.getItem('pastroCompanies') || '[]')
    const userCompany = storedCompanies.find((c: any) => {
      const companyEmail = (c.email || '').toLowerCase().trim()
      const userEmail = (currentUser.email || '').toLowerCase().trim()
      return companyEmail === userEmail
    })

    if (userCompany) {
      router.push('/company/edit')
    } else {
      alert('Ju nuk keni regjistruar ende një kompani. Po të ridrejtojmë në faqen e regjistrimit...')
      router.push('/register')
    }
  }

  const getUserDisplayName = () => {
    if (!currentUser) return ''
    if (currentUser.role === 'admin' || currentUser.email === 'admin@pastro.com') return 'Admin'
    if (currentUser.fullName) return currentUser.fullName
    if (currentUser.firstName && currentUser.lastName) return `${currentUser.firstName} ${currentUser.lastName}`
    if (currentUser.firstName) return currentUser.firstName
    if (currentUser.companyName) return currentUser.companyName
    return currentUser.email || 'Përdorues'
  }

  return (
    <header className="bg-white shadow-sm sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center py-4">
          {/* Logo */}
          <Link href="/" className="flex items-center">
            <div className="text-2xl font-bold text-blue-600">Pastro.com</div>
          </Link>

          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-4">
            <Link href="/" className="text-gray-700 hover:text-blue-600 transition-colors font-medium">
              Kryefaqja
            </Link>
            <Link href="/services" className="text-gray-700 hover:text-blue-600 transition-colors font-medium">
              Shërbimet
            </Link>
            <Link href="/services/office" className="text-gray-700 hover:text-blue-600 transition-colors font-medium">
              Pastrimi i Zyrës
            </Link>
            <Link href="/services/home" className="text-gray-700 hover:text-blue-600 transition-colors font-medium">
              Pastrimi i Shtëpisë
            </Link>
            <Link href="/services/deep" className="text-gray-700 hover:text-blue-600 transition-colors font-medium">
              Pastrimi i Detajuar
            </Link>
            <Link href="/services/yard" className="text-gray-700 hover:text-blue-600 transition-colors font-medium">
              Pastrimi i Oborreve
            </Link>
            <Link href="/services/chemical" className="text-gray-700 hover:text-blue-600 transition-colors font-medium">
              Pastrimi Kimik
            </Link>
            <Link href="/services/car" className="text-gray-700 hover:text-blue-600 transition-colors font-medium">
              Pastrimi i Veturave
            </Link>
          </nav>

          {/* Desktop Auth Buttons */}
          <div className="hidden md:flex items-center space-x-4">
            {currentUser ? (
              <div className="relative">
                <button
                  onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                  className="flex items-center space-x-2 px-4 py-2 text-gray-700 hover:bg-gray-100 rounded-lg transition-colors"
                >
                  <div className="w-8 h-8 bg-gray-300 rounded-full flex items-center justify-center">
                    <UserIcon className="h-4 w-4 text-gray-600" />
                  </div>
                  <span className="font-medium">{getUserDisplayName()}</span>
                  <ChevronDown className="h-4 w-4" />
                </button>

                {userDropdownOpen && (
                  <div className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-gray-200 py-1">
                    <button
                      onClick={handleManageCompany}
                      className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors"
                    >
                      Menaxho kompaninë
                    </button>
                    <button
                      onClick={handleSignOut}
                      className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors"
                    >
                      Ç'kyçu
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <>
                <Link
                  href="/auth/signin"
                  className="border border-gray-700 bg-transparent text-gray-700 hover:bg-gray-50 px-4 py-2 rounded-full transition-colors font-medium"
                >
                  Kyçu
                </Link>
                <Link
                  href="/register"
                  className="border border-gray-700 bg-transparent text-gray-700 hover:bg-gray-50 px-4 py-2 rounded-full transition-colors font-medium"
                >
                  Regjistro Kompani
                </Link>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden p-2 text-gray-700 hover:text-gray-900"
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <>
          {/* Overlay */}
          <div 
            className="fixed inset-0 bg-black bg-opacity-50 z-40 md:hidden"
            onClick={() => setMobileMenuOpen(false)}
          />
          
          {/* Menu */}
          <div className="fixed top-0 right-0 w-full max-w-sm bg-white h-full z-50 shadow-xl overflow-y-auto md:hidden transform transition-transform duration-300">
            {/* Mobile Menu Header */}
            <div className="sticky top-0 bg-white border-b border-gray-200 px-3 py-2 flex items-center justify-between z-10">
              <div className="flex items-center space-x-1.5">
                <Building2 className="h-5 w-5 text-blue-600" />
                <h2 className="text-base font-bold text-blue-600">Pastro.com</h2>
              </div>
              <div className="flex items-center space-x-1.5">
                {currentUser ? (
                  <button
                    onClick={handleSignOut}
                    className="px-2 py-1 border border-gray-300 rounded-full text-xs font-medium text-gray-700 hover:bg-gray-50 whitespace-nowrap"
                  >
                    Ç'kyçu
                  </button>
                ) : (
                  <>
                    <Link
                      href="/auth/signin"
                      className="px-2 py-1 border border-gray-300 rounded-full text-xs font-medium text-gray-700 hover:bg-gray-50 whitespace-nowrap"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      Kyçu
                    </Link>
                    <Link
                      href="/register"
                      className="px-2 py-1 border border-gray-300 rounded-full text-xs font-medium text-gray-700 hover:bg-gray-50 whitespace-nowrap"
                      onClick={() => setMobileMenuOpen(false)}
                    >
                      Regjistro Kompani
                    </Link>
                  </>
                )}
                <button
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-1.5 hover:bg-gray-100 rounded-md flex items-center justify-center min-w-[36px] min-h-[36px]"
                  aria-label="Close menu"
                >
                  <X className="h-5 w-5 text-gray-700" />
                </button>
              </div>
            </div>

            {/* Menu Items */}
            <nav className="px-4 py-4">
              <Link 
                href="/" 
                className="flex items-center px-4 py-3 border-b border-gray-100 hover:bg-gray-50"
                onClick={() => setMobileMenuOpen(false)}
              >
                <Home className="h-5 w-5 mr-3 text-gray-700" />
                <span className="text-gray-900 font-medium">Kryefaqja</span>
              </Link>
              <Link 
                href="/services" 
                className="flex items-center px-4 py-3 border-b border-gray-100 hover:bg-gray-50"
                onClick={() => setMobileMenuOpen(false)}
              >
                <Sparkles className="h-5 w-5 mr-3 text-gray-700" />
                <span className="text-gray-900 font-medium">Shërbimet</span>
              </Link>
              <Link 
                href="/services/office" 
                className="flex items-center px-4 py-3 border-b border-gray-100 hover:bg-gray-50"
                onClick={() => setMobileMenuOpen(false)}
              >
                <Building2 className="h-5 w-5 mr-3 text-gray-700" />
                <span className="text-gray-900 font-medium">Pastrimi i Zyrës</span>
              </Link>
              <Link 
                href="/services/home" 
                className="flex items-center px-4 py-3 border-b border-gray-100 hover:bg-gray-50"
                onClick={() => setMobileMenuOpen(false)}
              >
                <Home className="h-5 w-5 mr-3 text-gray-700" />
                <span className="text-gray-900 font-medium">Pastrimi i Shtëpisë</span>
              </Link>
              <Link 
                href="/services/deep" 
                className="flex items-center px-4 py-3 border-b border-gray-100 hover:bg-gray-50"
                onClick={() => setMobileMenuOpen(false)}
              >
                <Sparkles className="h-5 w-5 mr-3 text-gray-700" />
                <span className="text-gray-900 font-medium">Pastrimi i Detajuar</span>
              </Link>
              <Link 
                href="/services/yard" 
                className="flex items-center px-4 py-3 border-b border-gray-100 hover:bg-gray-50"
                onClick={() => setMobileMenuOpen(false)}
              >
                <TreePine className="h-5 w-5 mr-3 text-gray-700" />
                <span className="text-gray-900 font-medium">Pastrimi i Oborreve</span>
              </Link>
              <Link 
                href="/services/chemical" 
                className="flex items-center px-4 py-3 border-b border-gray-100 hover:bg-gray-50"
                onClick={() => setMobileMenuOpen(false)}
              >
                <FlaskConical className="h-5 w-5 mr-3 text-gray-700" />
                <span className="text-gray-900 font-medium">Pastrimi Kimik</span>
              </Link>
              <Link 
                href="/services/car" 
                className="flex items-center px-4 py-3 border-b border-gray-100 hover:bg-gray-50"
                onClick={() => setMobileMenuOpen(false)}
              >
                <Car className="h-5 w-5 mr-3 text-gray-700" />
                <span className="text-gray-900 font-medium">Pastrimi i Veturave</span>
              </Link>

              {/* Bottom Buttons */}
              {currentUser ? (
                <>
                  <button
                    onClick={() => {
                      handleManageCompany()
                      setMobileMenuOpen(false)
                    }}
                    className="flex items-center px-4 py-3 border-b border-gray-100 hover:bg-gray-50 w-full text-left"
                  >
                    <span className="text-gray-900 font-medium">Menaxho kompaninë</span>
                  </button>
                  <button
                    onClick={() => {
                      handleSignOut()
                      setMobileMenuOpen(false)
                    }}
                    className="flex items-center px-4 py-3 border-b border-gray-100 hover:bg-gray-50 w-full text-left"
                  >
                    <span className="text-gray-900 font-medium">Ç'kyçu</span>
                  </button>
                </>
              ) : (
                <Link
                  href="/auth/signin"
                  className="flex items-center px-4 py-3 border-b border-gray-100 hover:bg-gray-50"
                  onClick={() => setMobileMenuOpen(false)}
                >
                  <span className="text-gray-900 font-medium">Kyçu</span>
                </Link>
              )}
            </nav>
          </div>
        </>
      )}
    </header>
  )
}

