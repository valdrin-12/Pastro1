import React from 'react'
import { ChevronDown } from 'lucide-react'

interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label?: string
  error?: string
  helperText?: string
  options?: Array<{ label: string; value: string | number }>
  placeholder?: string
}

export default function Select(
  {
    label,
    error,
    helperText,
    options = [],
    placeholder = 'Zgjedh një opsion',
    className = '',
    children,
    ...props
  }: SelectProps,
  ref?: React.Ref<HTMLSelectElement>
) {
  return (
    <div className="flex flex-col">
      {label && (
        <label htmlFor={props.id} className="block text-sm font-medium text-gray-900 dark:text-white mb-2">
          {label}
        </label>
      )}
      <div className="relative">
        <select
          ref={ref}
          className={`
            w-full px-4 py-3 pr-10
            bg-gray-50 dark:bg-gray-900
            border border-gray-300 dark:border-gray-700
            ${error ? 'border-red-500 dark:border-red-500' : ''}
            text-gray-900 dark:text-white
            rounded-lg
            focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-0 dark:focus:ring-offset-black
            focus:border-blue-500
            transition-all
            appearance-none
            cursor-pointer
            ${className}
          `}
          {...props}
        >
          {placeholder && <option value="">{placeholder}</option>}
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
          {children}
        </select>
        <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-500 dark:text-gray-400 pointer-events-none" />
      </div>
      {error && <p className="text-xs text-red-600 dark:text-red-400 mt-1">{error}</p>}
      {helperText && !error && (
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{helperText}</p>
      )}
    </div>
  )
}

export const ForwardedSelect = React.forwardRef(Select)
