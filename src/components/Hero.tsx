import type { HeroContent } from '../types/contentful'

interface HeroProps {
  data: HeroContent
}

export function Hero({ data }: HeroProps) {
  return (
    <section id="hero" className="min-h-screen flex flex-col items-center justify-center text-center px-4 pt-16">
      <h1 className="text-5xl font-bold text-gray-900 mb-4">{data.name}</h1>
      <p className="text-xl text-gray-500 mb-8 max-w-lg">{data.tagline}</p>
      <a
        href={data.ctaUrl}
        className="inline-block bg-gray-900 text-white px-6 py-3 rounded-lg font-medium hover:bg-gray-700 transition-colors"
      >
        {data.ctaLabel}
      </a>
    </section>
  )
}
