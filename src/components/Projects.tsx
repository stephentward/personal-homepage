import type { ProjectContent } from '../types/contentful'
import { ProjectCard } from './ProjectCard'

interface ProjectsProps {
  data: ProjectContent[]
}

export function Projects({ data }: ProjectsProps) {
  return (
    <section id="projects" className="py-24 px-4 max-w-5xl mx-auto">
      <h2 className="text-3xl font-bold text-gray-900 mb-8">Projects</h2>
      {data.length === 0 ? (
        <p className="text-gray-500">No projects to display yet.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {data.map((project) => (
            <ProjectCard key={project.title} data={project} />
          ))}
        </div>
      )}
    </section>
  )
}
