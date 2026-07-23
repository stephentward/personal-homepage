import { useEffect } from 'react'
import { documentToReactComponents } from '@contentful/rich-text-react-renderer'
import type { PrivacyPolicyContent } from '../types/contentful'

interface Props {
  data: PrivacyPolicyContent
  onClose: () => void
}

export function PrivacyPolicy({ data, onClose }: Props) {
  useEffect(() => {
    document.body.classList.add('overflow-hidden')
    return () => document.body.classList.remove('overflow-hidden')
  }, [])

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 overflow-y-auto py-12 px-4"
      data-testid="privacy-backdrop"
      onClick={onClose}
    >
      <div
        className="relative bg-white rounded-lg shadow-xl max-w-2xl w-full p-8"
        data-testid="privacy-panel"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          aria-label="Close"
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-700 transition-colors text-2xl leading-none"
        >
          &times;
        </button>
        <h1 className="text-2xl font-bold text-gray-900 mb-6">{data.title}</h1>
        <div className="prose prose-gray max-w-none text-gray-700 space-y-4">
          {documentToReactComponents(data.body)}
        </div>
      </div>
    </div>
  )
}
