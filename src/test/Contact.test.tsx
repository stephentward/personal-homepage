import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { Contact } from '../components/Contact'
import type { ContactContent } from '../types/contentful'

const mockData: ContactContent = {
  email: 'jane@example.com',
  githubUrl: 'https://github.com/jane',
  linkedinUrl: 'https://linkedin.com/in/jane',
}

describe('Contact', () => {
  it('renders the section heading', () => {
    render(<Contact data={mockData} />)
    expect(screen.getByRole('heading', { name: /contact/i })).toBeInTheDocument()
  })

  it('renders email as a mailto link', () => {
    render(<Contact data={mockData} />)
    const link = screen.getByRole('link', { name: /jane@example.com/i })
    expect(link).toHaveAttribute('href', 'mailto:jane@example.com')
  })

  it('renders GitHub link', () => {
    render(<Contact data={mockData} />)
    expect(screen.getByRole('link', { name: /github/i })).toHaveAttribute('href', 'https://github.com/jane')
  })

  it('renders LinkedIn link', () => {
    render(<Contact data={mockData} />)
    expect(screen.getByRole('link', { name: /linkedin/i })).toHaveAttribute('href', 'https://linkedin.com/in/jane')
  })
})
