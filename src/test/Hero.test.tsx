import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { Hero } from '../components/Hero'
import type { HeroContent } from '../types/contentful'

const mockData: HeroContent = {
  name: 'Jane Doe',
  tagline: 'I build things for the web',
  ctaLabel: 'See my work',
  ctaUrl: '#projects',
}

describe('Hero', () => {
  it('renders name and tagline', () => {
    render(<Hero data={mockData} />)
    expect(screen.getByText('Jane Doe')).toBeInTheDocument()
    expect(screen.getByText('I build things for the web')).toBeInTheDocument()
  })

  it('renders CTA button with correct href', () => {
    render(<Hero data={mockData} />)
    const cta = screen.getByRole('link', { name: 'See my work' })
    expect(cta).toHaveAttribute('href', '#projects')
  })
})
