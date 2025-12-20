'use client'

import Link from 'next/link'
import Header from '@/components/layout/Header'
import Footer from '@/components/common/Footer'
import ServiceCard from '@/components/service/ServiceCard'
import { Building2, Home, Sparkles, TreePine, FlaskConical, Car } from 'lucide-react'

const serviceCategories = [
  { id: 'zyres', name: 'Pastrimi i Zyrës', icon: Building2, color: 'border-orange-500', link: '/services/office', description: 'Shërbime profesionale pastrimi për zyrat tuaja' },
  { id: 'brendshem', name: 'Pastrimi i Shtëpisë', icon: Home, color: 'border-yellow-500', link: '/services/home', description: 'Pastrim i thellë dhe profesional për shtëpinë tuaj' },
  { id: 'thelle', name: 'Pastrimi i Detajuar', icon: Sparkles, color: 'border-purple-500', link: '/services/deep', description: 'Pastrim i plotë dhe i detajuar për çdo nevojë' },
  { id: 'oborreve', name: 'Pastrimi i Oborreve', icon: TreePine, color: 'border-green-500', link: '/services/yard', description: 'Shërbime profesionale pastrimi për oborret tuaja' },
  { id: 'kimik', name: 'Pastrimi Kimik', icon: FlaskConical, color: 'border-cyan-500', link: '/services/chemical', description: 'Pastrim kimik profesional me produkte të sigurta' },
  { id: 'veturave', name: 'Pastrimi i Veturave', icon: Car, color: 'border-indigo-500', link: '/services/car', description: 'Pastrim i brendshëm dhe i jashtëm për veturat tuaja' }
]

export default function ServicesPage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-green-50">
      <Header />

      {/* Hero Section */}
      <section className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
            Shërbimet Tona
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Zgjidhni shërbimin që ju nevojitet dhe gjeni kompaninë e duhur për ju.
          </p>
        </div>
      </section>

      {/* Services Grid */}
      <section className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
            {serviceCategories.map(category => (
              <ServiceCard
                key={category.id}
                name={category.name}
                description={category.description}
                icon={category.icon}
                href={category.link}
                color={category.color}
              />
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  )
}


