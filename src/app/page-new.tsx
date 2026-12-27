'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import ModernHeader from '@/components/layout/ModernHeader'
import Hero from '@/components/common/Hero'
import ModernCard from '@/components/common/ModernCard'
import ModernServiceCard from '@/components/common/ModernServiceCard'
import { 
  Building2, Home, Sparkles, TreePine, FlaskConical, Car,
  ArrowRight, CheckCircle, Star, Shield, Clock, Users
} from 'lucide-react'

interface Service {
  id: string
  name: string
  icon: any
  description: string
  features: string[]
}

const services: Service[] = [
  {
    id: '1',
    name: 'Office Cleaning',
    icon: Building2,
    description: 'Professional cleaning for workspaces',
    features: ['Daily', 'Weekly', 'Monthly'],
  },
  {
    id: '2',
    name: 'Home Cleaning',
    icon: Home,
    description: 'Deep clean for your residence',
    features: ['Standard', 'Deep', 'Spring'],
  },
  {
    id: '3',
    name: 'Deep Cleaning',
    icon: Sparkles,
    description: 'Thorough and detailed cleaning',
    features: ['Kitchen', 'Bathroom', 'All rooms'],
  },
  {
    id: '4',
    name: 'Yard & Garden',
    icon: TreePine,
    description: 'Outdoor space maintenance',
    features: ['Landscaping', 'Maintenance'],
  },
  {
    id: '5',
    name: 'Chemical Cleaning',
    icon: FlaskConical,
    description: 'Industrial-grade cleaning solutions',
    features: ['Professional', 'Eco-friendly'],
  },
  {
    id: '6',
    name: 'Car Washing',
    icon: Car,
    description: 'Premium vehicle cleaning',
    features: ['Interior', 'Exterior', 'Detail'],
  },
]

const features = [
  {
    icon: <CheckCircle className="w-6 h-6" />,
    title: 'Verified Companies',
    description: 'All service providers are thoroughly vetted and certified',
  },
  {
    icon: <Star className="w-6 h-6" />,
    title: 'Quality Guaranteed',
    description: 'High-quality service with customer satisfaction guaranteed',
  },
  {
    icon: <Shield className="w-6 h-6" />,
    title: 'Secure & Safe',
    description: 'Your privacy and security are our top priorities',
  },
  {
    icon: <Clock className="w-6 h-6" />,
    title: 'On-Time Delivery',
    description: 'Reliable scheduling and punctual service every time',
  },
  {
    icon: <Users className="w-6 h-6" />,
    title: 'Expert Team',
    description: 'Trained professionals dedicated to excellence',
  },
]

export default function HomePage() {
  const router = useRouter()
  const [selectedService, setSelectedService] = useState<string | null>(null)

  return (
    <div className="min-h-screen bg-white dark:bg-black">
      <ModernHeader />

      {/* Hero Section */}
      <Hero
        title="Professional Cleaning Services"
        subtitle="Book trusted cleaning companies in Kosovo. From office spaces to homes, we connect you with verified professionals."
        cta={{
          text: 'Get Started',
          onClick: () => router.push('/auth/register'),
        }}
        secondaryCta={{
          text: 'Browse Companies',
          onClick: () => router.push('/companies'),
        }}
      />

      {/* Services Section */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 bg-gray-50 dark:bg-gray-900">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-4">
              Our Services
            </h2>
            <p className="text-xl text-gray-600 dark:text-gray-400">
              Choose from a wide range of professional cleaning services
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.map((service) => (
              <ModernServiceCard
                key={service.id}
                icon={service.icon}
                title={service.name}
                description={service.description}
                features={service.features}
                isSelected={selectedService === service.id}
                onClick={() => setSelectedService(service.id)}
              />
            ))}
          </div>

          <div className="mt-12 text-center">
            <button
              onClick={() => router.push('/services')}
              className="inline-flex items-center gap-2 px-8 py-3 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold transition-colors duration-200"
            >
              View All Services
              <ArrowRight size={20} />
            </button>
          </div>
        </div>
      </section>

      {/* Why Choose Us Section */}
      <section className="py-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-4">
              Why Choose Us
            </h2>
            <p className="text-xl text-gray-600 dark:text-gray-400">
              Experience the difference with our professional approach
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {features.map((feature, index) => (
              <ModernCard
                key={index}
                icon={feature.icon}
                title={feature.title}
                description={feature.description}
                badge={`Feature ${index + 1}`}
                badgeColor={['blue', 'green', 'purple', 'orange', 'blue'][index % 5] as any}
              />
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-24 px-4 sm:px-6 lg:px-8 bg-gradient-to-r from-blue-600 to-purple-600">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-4xl md:text-5xl font-bold text-white mb-6">
            Ready to Get Your Space Clean?
          </h2>
          <p className="text-xl text-blue-100 mb-8">
            Join thousands of satisfied customers who trust our platform
          </p>
          <button
            onClick={() => router.push('/auth/register')}
            className="inline-flex items-center gap-2 px-8 py-4 rounded-lg bg-white text-blue-600 font-semibold hover:bg-gray-100 transition-colors duration-200"
          >
            Book Now
            <ArrowRight size={20} />
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 dark:bg-black text-gray-400 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            <div>
              <h3 className="font-semibold text-white mb-4">Pastro</h3>
              <p className="text-sm">Professional cleaning services for Kosovo</p>
            </div>
            <div>
              <h4 className="font-semibold text-white mb-4">Services</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="hover:text-white transition">Office Cleaning</a></li>
                <li><a href="#" className="hover:text-white transition">Home Cleaning</a></li>
                <li><a href="#" className="hover:text-white transition">Deep Cleaning</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-white mb-4">Company</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="hover:text-white transition">About</a></li>
                <li><a href="#" className="hover:text-white transition">Contact</a></li>
                <li><a href="#" className="hover:text-white transition">Blog</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-white mb-4">Legal</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="hover:text-white transition">Privacy</a></li>
                <li><a href="#" className="hover:text-white transition">Terms</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 pt-8 text-center text-sm">
            <p>&copy; 2024 Pastro. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
