import React from 'react'

interface ModernCardProps {
  icon?: React.ReactNode
  title: string
  description: string
  image?: string
  badge?: string
  badgeColor?: 'blue' | 'green' | 'purple' | 'orange'
  onClick?: () => void
  href?: string
}

export default function ModernCard({
  icon,
  title,
  description,
  image,
  badge,
  badgeColor = 'blue',
  onClick,
  href,
}: ModernCardProps) {
  const badgeColorMap = {
    blue: 'bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-100',
    green: 'bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-100',
    purple: 'bg-purple-100 dark:bg-purple-900 text-purple-700 dark:text-purple-100',
    orange: 'bg-orange-100 dark:bg-orange-900 text-orange-700 dark:text-orange-100',
  }

  const content = (
    <div className="h-full flex flex-col">
      {image && (
        <div className="w-full h-40 bg-gradient-to-br from-gray-200 to-gray-300 dark:from-gray-700 dark:to-gray-800 rounded-xl mb-4 overflow-hidden flex items-center justify-center">
          <img src={image} alt={title} className="w-full h-full object-cover" />
        </div>
      )}

      {icon && !image && (
        <div className="w-12 h-12 bg-gradient-to-br from-blue-100 to-purple-100 dark:from-blue-900 dark:to-purple-900 rounded-xl mb-4 flex items-center justify-center">
          {icon}
        </div>
      )}

      {badge && (
        <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium mb-3 w-fit ${badgeColorMap[badgeColor]}`}>
          {badge}
        </span>
      )}

      <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
        {title}
      </h3>

      <p className="text-gray-600 dark:text-gray-400 text-sm leading-relaxed flex-grow">
        {description}
      </p>
    </div>
  )

  return (
    <div
      onClick={onClick}
      className={`group relative bg-white dark:bg-gray-800 rounded-2xl p-6 border border-gray-200 dark:border-gray-700 transition-all duration-300 hover:border-gray-300 dark:hover:border-gray-600 hover:shadow-lg dark:hover:shadow-2xl ${
        onClick || href ? 'cursor-pointer' : ''
      }`}
    >
      <div className="absolute inset-0 bg-gradient-to-br from-blue-50 to-transparent dark:from-blue-900/20 dark:to-transparent opacity-0 group-hover:opacity-100 rounded-2xl transition-opacity duration-300 pointer-events-none"></div>

      <div className="relative z-10">
        {href ? <a href={href}>{content}</a> : content}
      </div>
    </div>
  )
}
