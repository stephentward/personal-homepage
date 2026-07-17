import type { ProjectContent } from '../types/contentful'

interface ProjectCardProps {
  data: ProjectContent
}

export function ProjectCard({ data }: ProjectCardProps) {
  const imageUrl = data.image?.fields?.file?.url

  return (
    <a
      href={data.url}
      target="_blank"
      rel="noopener noreferrer"
      className="block border border-gray-200 rounded-xl overflow-hidden hover:shadow-md transition-shadow"
    >
      {imageUrl && (
        <img
          src={`https:${imageUrl}`}
          alt={data.title}
          className="w-full h-40 object-cover"
        />
      )}
      <div className="p-4">
        <h3 className="font-semibold text-gray-900 mb-1">{data.title}</h3>
        <p className="text-sm text-gray-500">{data.description}</p>
      </div>
    </a>
  )
}
