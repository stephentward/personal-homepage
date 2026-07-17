import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { Projects } from '../components/Projects'
import type { ProjectContent } from '../types/contentful'

const mockProjects: ProjectContent[] = [
  { id: 'test-id-1', title: 'Alpha', description: 'First project', url: 'https://alpha.com', image: undefined, order: 1 },
  { id: 'test-id-2', title: 'Beta', description: 'Second project', url: 'https://beta.com', image: undefined, order: 2 },
]

describe('Projects', () => {
  it('renders the section heading', () => {
    render(<Projects data={mockProjects} />)
    expect(screen.getByRole('heading', { name: /projects/i })).toBeInTheDocument()
  })

  it('renders a card for each project', () => {
    render(<Projects data={mockProjects} />)
    expect(screen.getByText('Alpha')).toBeInTheDocument()
    expect(screen.getByText('Beta')).toBeInTheDocument()
  })

  it('renders project links with correct href', () => {
    render(<Projects data={mockProjects} />)
    const links = screen.getAllByRole('link')
    const hrefs = links.map((l) => l.getAttribute('href'))
    expect(hrefs).toContain('https://alpha.com')
    expect(hrefs).toContain('https://beta.com')
  })

  it('renders empty state when no projects', () => {
    render(<Projects data={[]} />)
    expect(screen.getByText(/no projects/i)).toBeInTheDocument()
  })
})
