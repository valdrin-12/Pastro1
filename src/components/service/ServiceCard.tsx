'use client'

import Link from 'next/link'
import { LucideIcon } from 'lucide-react'

interface ServiceCardProps {
  name: string
  description?: string
  icon: LucideIcon
  href: string
  color: string
}

export default function ServiceCard({ name, description, icon: Icon, href, color }: ServiceCardProps) {
  return (
    <Link
      href={href}
      className={`bg-white rounded-xl shadow-lg p-6 hover:shadow-xl transition-all card-hover border-t-4 ${color}`}
    >
      <div className="flex items-start">
        <div className={`p-3 rounded-lg ${color.replace('border-', 'bg-').replace('-500', '-100')}`}>
          <Icon className={`h-6 w-6 ${color.replace('border-', 'text-')}`} />
        </div>
        <div className="ml-4 flex-1">
          <h3 className="text-lg font-semibold text-gray-900 mb-2">{name}</h3>
          {description && (
            <p className="text-sm text-gray-600 line-clamp-2">{description}</p>
          )}
        </div>
      </div>
    </Link>
  )
}


