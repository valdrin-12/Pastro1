import React from 'react'
import { LucideIcon } from 'lucide-react'

interface ModernServiceCardProps {
  icon: LucideIcon
  title: string
  description: string
  features?: string[]
  onClick?: () => void
  isSelected?: boolean
}

export default function ModernServiceCard({
  icon: Icon,
  title,
  description,
  features,
  onClick,
  isSelected,
}: ModernServiceCardProps) {
  return (
    <button
      onClick={onClick}
      className={`w-full text-left p-6 rounded-2xl border-2 transition-all duration-300 group ${
        isSelected
          ? 'border-blue-600 bg-blue-50 dark:bg-blue-900/20'
          : 'border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 hover:border-gray-300 dark:hover:border-gray-600'
      }`}
    >
      <div className="flex items-start gap-4">
        <div
          className={`w-12 h-12 rounded-xl flex items-center justify-center transition-all duration-300 ${
            isSelected
              ? 'bg-blue-600 text-white'
              : 'bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white group-hover:bg-gray-200 dark:group-hover:bg-gray-600'
          }`}
        >
          <Icon size={24} />
        </div>

        <div className="flex-1">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">
            {title}
          </h3>
          <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
            {description}
          </p>

          {features && features.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {features.map((feature, index) => (
                <span
                  key={index}
                  className="inline-flex px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 text-xs rounded-md"
                >
                  {feature}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>
    </button>
  )
}
