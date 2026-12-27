import React from 'react'

interface CheckboxProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
  helperText?: string
}

export default function Checkbox(
  { label, error, helperText, className = '', ...props }: CheckboxProps,
  ref?: React.Ref<HTMLInputElement>
) {
  return (
    <div className="flex flex-col">
      <div className="flex items-center gap-3">
        <input
          ref={ref}
          type="checkbox"
          className={`
            w-5 h-5 rounded cursor-pointer
            border-2 border-gray-300 dark:border-gray-700
            bg-white dark:bg-gray-900
            text-blue-500
            focus:ring-2 focus:ring-blue-500 focus:ring-offset-0 dark:focus:ring-offset-black
            checked:bg-blue-500 checked:border-blue-500
            transition-colors
            ${className}
          `}
          {...props}
        />
        {label && (
          <label htmlFor={props.id} className="text-sm font-medium text-gray-900 dark:text-white cursor-pointer">
            {label}
          </label>
        )}
      </div>
      {error && <p className="text-xs text-red-600 dark:text-red-400 mt-1">{error}</p>}
      {helperText && !error && (
        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">{helperText}</p>
      )}
    </div>
  )
}

export const ForwardedCheckbox = React.forwardRef(Checkbox)
