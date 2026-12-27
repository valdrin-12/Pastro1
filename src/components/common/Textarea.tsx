import React from 'react'

interface TextareaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string
  error?: string
  helperText?: string
  maxLength?: number
  showCharCount?: boolean
}

export default function Textarea(
  {
    label,
    error,
    helperText,
    maxLength,
    showCharCount = false,
    className = '',
    value,
    ...props
  }: TextareaProps,
  ref?: React.Ref<HTMLTextAreaElement>
) {
  const charCount = typeof value === 'string' ? value.length : 0

  return (
    <div className="flex flex-col">
      {label && (
        <label htmlFor={props.id} className="block text-sm font-medium text-gray-900 dark:text-white mb-2">
          {label}
        </label>
      )}
      <textarea
        ref={ref}
        maxLength={maxLength}
        value={value}
        className={`
          w-full px-4 py-3
          bg-gray-50 dark:bg-gray-900
          border border-gray-300 dark:border-gray-700
          ${error ? 'border-red-500 dark:border-red-500' : ''}
          text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400
          rounded-lg
          focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-0 dark:focus:ring-offset-black
          focus:border-blue-500
          transition-all
          resize-none
          ${className}
        `}
        {...props}
      />
      <div className="flex justify-between items-center mt-2">
        <div>
          {error && <p className="text-xs text-red-600 dark:text-red-400">{error}</p>}
          {helperText && !error && (
            <p className="text-xs text-gray-500 dark:text-gray-400">{helperText}</p>
          )}
        </div>
        {showCharCount && maxLength && (
          <p className="text-xs text-gray-500 dark:text-gray-400">
            {charCount} / {maxLength}
          </p>
        )}
      </div>
    </div>
  )
}

export const ForwardedTextarea = React.forwardRef(Textarea)
