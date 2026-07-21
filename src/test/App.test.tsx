import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import App from '../App'
import { useContentful } from '../hooks/useContentful'
import type { SiteContent } from '../types/contentful'
import { BLOCKS } from '@contentful/rich-text-types'
import type { Document } from '@contentful/rich-text-types'

vi.mock('../hooks/useContentful')

const mockBio: Document = {
  nodeType: BLOCKS.DOCUMENT,
  data: {},
  content: [
    {
      nodeType: BLOCKS.PARAGRAPH,
      data: {},
      content: [{ nodeType: 'text', value: 'I am a developer.', marks: [], data: {} }],
    },
  ],
}

const mockData: SiteContent = {
  hero: {
    name: 'Jane Doe',
    tagline: 'I build things for the web',
    ctaLabel: 'See my work',
    ctaUrl: '#projects',
  },
  about: {
    bio: mockBio,
    photo: undefined,
  },
  projects: [
    {
      id: 'test-id-1',
      title: 'My Project',
      description: 'A cool project',
      url: 'https://example.com',
      image: undefined,
      order: 1,
    },
  ],
  contact: {
    email: 'jane@example.com',
    githubUrl: 'https://github.com/jane',
    linkedinUrl: 'https://linkedin.com/in/jane',
  },
}

beforeEach(() => {
  vi.mocked(useContentful).mockReturnValue({
    data: mockData,
    loading: false,
    error: null,
    retry: vi.fn(),
  })
})

describe('App', () => {
  it('renders all four sections', () => {
    render(<App />)
    expect(screen.getByText('Jane Doe')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /about/i })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /projects/i })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: /contact/i })).toBeInTheDocument()
  })

  it('renders ErrorBanner when error is set', () => {
    vi.mocked(useContentful).mockReturnValue({ loading: false, error: 'Fetch failed', retry: vi.fn(), data: null })
    render(<App />)
    expect(screen.getByText('Fetch failed')).toBeInTheDocument()
  })

  it('renders skeleton sections while loading', () => {
    vi.mocked(useContentful).mockReturnValue({ loading: true, error: null, retry: vi.fn(), data: null })
    render(<App />)
    // SkeletonSection renders animate-pulse divs — verify the main content is NOT rendered
    expect(screen.queryByText('Jane Doe')).not.toBeInTheDocument()
  })
})
