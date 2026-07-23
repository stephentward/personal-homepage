import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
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

const mockPrivacyBody: Document = {
  nodeType: BLOCKS.DOCUMENT,
  data: {},
  content: [],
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
  privacyPolicy: {
    title: 'Privacy Policy',
    body: mockPrivacyBody,
  },
}

beforeEach(() => {
  vi.mocked(useContentful).mockReturnValue({
    data: mockData,
    loading: false,
    error: null,
    retry: vi.fn(),
  })
  Object.defineProperty(window, 'location', {
    value: { pathname: '/' },
    writable: true,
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

  it('renders a Privacy Policy footer button', () => {
    render(<App />)
    expect(screen.getByRole('button', { name: /privacy policy/i })).toBeInTheDocument()
  })

  it('opens the modal and pushes /privacy-policy to history when footer button is clicked', () => {
    const pushState = vi.spyOn(window.history, 'pushState')
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: /privacy policy/i }))
    expect(screen.getByRole('heading', { name: 'Privacy Policy' })).toBeInTheDocument()
    expect(pushState).toHaveBeenCalledWith({}, '', '/privacy-policy')
  })

  it('opens privacy policy modal when pathname is /privacy-policy', () => {
    Object.defineProperty(window, 'location', { value: { pathname: '/privacy-policy' }, writable: true })
    render(<App />)
    expect(screen.getByRole('heading', { name: 'Privacy Policy' })).toBeInTheDocument()
  })

  it('does not show privacy policy modal on root path', () => {
    render(<App />)
    expect(screen.queryByRole('heading', { name: 'Privacy Policy' })).not.toBeInTheDocument()
  })

  it('closes the privacy policy modal and pushes / to history', () => {
    Object.defineProperty(window, 'location', { value: { pathname: '/privacy-policy' }, writable: true })
    const pushState = vi.spyOn(window.history, 'pushState')
    render(<App />)
    fireEvent.click(screen.getByRole('button', { name: /close/i }))
    expect(screen.queryByRole('heading', { name: 'Privacy Policy' })).not.toBeInTheDocument()
    expect(pushState).toHaveBeenCalledWith({}, '', '/')
  })

  it('renders ErrorBanner when error is set', () => {
    vi.mocked(useContentful).mockReturnValue({ loading: false, error: 'Fetch failed', retry: vi.fn(), data: null })
    render(<App />)
    expect(screen.getByText('Fetch failed')).toBeInTheDocument()
  })

  it('renders skeleton sections while loading', () => {
    vi.mocked(useContentful).mockReturnValue({ loading: true, error: null, retry: vi.fn(), data: null })
    render(<App />)
    expect(screen.queryByText('Jane Doe')).not.toBeInTheDocument()
  })
})
