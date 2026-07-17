import { documentToReactComponents } from '@contentful/rich-text-react-renderer'
import type { AboutContent } from '../types/contentful'

interface AboutProps {
  data: AboutContent
}

export function About({ data }: AboutProps) {
  const photoUrl = data.photo?.fields?.file?.url

  return (
    <section id="about" className="py-24 px-4 max-w-3xl mx-auto">
      <h2 className="text-3xl font-bold text-gray-900 mb-8">About</h2>
      <div className="flex flex-col md:flex-row gap-8 items-start">
        {photoUrl && (
          <img
            src={`https:${photoUrl}`}
            alt="Profile photo"
            className="w-40 h-40 rounded-full object-cover shrink-0"
          />
        )}
        <div className="prose prose-gray max-w-none text-gray-600 leading-relaxed">
          {documentToReactComponents(data.bio)}
        </div>
      </div>
    </section>
  )
}
