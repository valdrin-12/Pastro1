'use client'

import { useEffect } from 'react'
import { X } from 'lucide-react'

interface CleaningOptionModalProps {
  isOpen: boolean
  onClose: () => void
  onSelectOption: (option: 'one-time' | 'recurring') => void
  companyName?: string
}

export default function CleaningOptionModal({
  isOpen,
  onClose,
  onSelectOption,
  companyName
}: CleaningOptionModalProps) {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden'
    } else {
      document.body.style.overflow = 'unset'
    }
    return () => {
      document.body.style.overflow = 'unset'
    }
  }, [isOpen])

  if (!isOpen) return null

  const handleSelect = (option: 'one-time' | 'recurring') => {
    onSelectOption(option)
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-2xl shadow-md p-10 max-w-md w-full mx-4 relative"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
        >
          <X className="h-6 w-6" />
        </button>

        {/* Title */}
        <h2 className="text-2xl font-bold text-gray-900 mb-8 text-center">
          Zgidhni Opsionin e Shërbimit
        </h2>

        {/* Options */}
        <div className="space-y-4">
          {/* Recurring Service */}
          <button
            onClick={() => handleSelect('recurring')}
            className="w-full bg-sky-400 hover:bg-sky-500 text-white rounded-full py-5 px-6 transition-colors text-center"
          >
            <div className="font-semibold text-lg">Shërbim</div>
            <div className="text-sm opacity-90">mujor/javor/ditor</div>
          </button>

          {/* One-time Service */}
          <button
            onClick={() => handleSelect('one-time')}
            className="w-full bg-emerald-400 hover:bg-emerald-500 text-white rounded-full py-5 px-6 transition-colors text-center"
          >
            <div className="font-semibold text-lg">Shërbim vetëm</div>
            <div className="text-sm opacity-90">nje dite</div>
          </button>
        </div>

        {/* Cancel */}
        <div className="text-center mt-6">
          <button
            onClick={onClose}
            className="text-gray-500 hover:text-gray-700 transition-colors text-sm"
          >
            Anulo
          </button>
        </div>
      </div>
    </div>
  )
}


