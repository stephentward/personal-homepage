import type { ContactContent } from '../types/contentful'

interface ContactProps {
  data: ContactContent
}

export function Contact({ data }: ContactProps) {
  return (
    <section id="contact" className="py-24 px-4 max-w-3xl mx-auto text-center">
      <h2 className="text-3xl font-bold text-gray-900 mb-8">Contact</h2>
      <div className="flex flex-col sm:flex-row items-center justify-center gap-6 text-gray-600">
        <a
          href={`mailto:${data.email}`}
          className="hover:text-gray-900 transition-colors"
        >
          {data.email}
        </a>
        <a
          href={data.githubUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="GitHub"
          className="hover:text-gray-900 transition-colors"
        >
          GitHub
        </a>
        <a
          href={data.linkedinUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="LinkedIn"
          className="hover:text-gray-900 transition-colors"
        >
          LinkedIn
        </a>
      </div>
    </section>
  )
}
