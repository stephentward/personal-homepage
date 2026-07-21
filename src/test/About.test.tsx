import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { About } from '../components/About'
import type { AboutContent } from '../types/contentful'
import { BLOCKS } from '@contentful/rich-text-types'
import type { Document } from '@contentful/rich-text-types'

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

const mockData: AboutContent = {
  bio: mockBio,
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
