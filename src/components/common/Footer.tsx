'use client'

import Link from 'next/link'
import { Building2 } from 'lucide-react'

export default function Footer() {
  return (
    <footer className="bg-gray-900 text-white py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <div className="flex items-center mb-4">
              <Building2 className="h-8 w-8 text-blue-400" />
              <h3 className="ml-2 text-xl font-bold">Pastro.com</h3>
            </div>
            <p className="text-gray-400">
              Lidhja e klientëve me shërbime profesionale pastrimi nëpër Kosovë.
            </p>
          </div>
          <div>
            <h4 className="text-lg font-semibold mb-4">Lidhje të Shpejta</h4>
            <ul className="space-y-2 text-gray-400">
              <li>
                <Link href="/" className="hover:text-white transition-colors">
                  Kryefaqja
                </Link>
              </li>
              <li>
                <Link href="/services" className="hover:text-white transition-colors">
                  Shërbimet
                </Link>
              </li>
              <li>
                <Link href="/register" className="hover:text-white transition-colors">
                  Regjistro Kompani
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <h4 className="text-lg font-semibold mb-4">Kontakt</h4>
            <p className="text-gray-400">
              Keni nevojë për ndihmë? Na kontaktoni në support@pastro.com
            </p>
          </div>
        </div>
        <div className="border-t border-gray-800 mt-8 pt-8 text-center text-gray-400">
          <p>&copy; 2024 Pastro.com. Të gjitha të drejtat e rezervuara.</p>
        </div>
      </div>
    </footer>
  )
}


