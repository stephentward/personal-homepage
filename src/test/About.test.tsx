import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { About } from '../components/About'
import type { AboutContent } from '../types/contentful'
import type { Document } from '@contentful/rich-text-types'

const mockBio: Document = {
  nodeType: 'document',
  data: {},
  content: [
    {
      nodeType: 'paragraph',
      data: {},
      content: [{ nodeType: 'text', value: 'I am a developer.', marks: [], data: {} }],
    },
  ],
}

const mockData: AboutContent = {
  bio: mockBio as unknown as import('contentful').Document,
  photo: undefined,
}

describe('About', () => {
  it('renders the section heading', () => {
    render(<About data={mockData} />)
    expect(screen.getByRole('heading', { name: /about/i })).toBeInTheDocument()
  })

  it('renders bio rich text content', () => {
    render(<About data={mockData} />)
    expect(screen.getByText('I am a developer.')).toBeInTheDocument()
  })

  it('does not render an image when photo is undefined', () => {
    render(<About data={mockData} />)
    expect(screen.queryByRole('img')).not.toBeInTheDocument()
  })
})
