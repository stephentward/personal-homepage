import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { PrivacyPolicy } from '../components/PrivacyPolicy'
import { BLOCKS } from '@contentful/rich-text-types'
import type { Document } from '@contentful/rich-text-types'

const mockBody: Document = {
  nodeType: BLOCKS.DOCUMENT,
  data: {},
  content: [
    {
      nodeType: BLOCKS.PARAGRAPH,
      data: {},
      content: [{ nodeType: 'text', value: 'We collect your data.', marks: [], data: {} }],
    },
  ],
}

const mockData = {
  title: 'Privacy Policy',
  body: mockBody,
}

describe('PrivacyPolicy', () => {
  it('renders the title', () => {
    render(<PrivacyPolicy data={mockData} onClose={vi.fn()} />)
    expect(screen.getByRole('heading', { name: 'Privacy Policy' })).toBeInTheDocument()
  })

  it('renders the rich text body', () => {
    render(<PrivacyPolicy data={mockData} onClose={vi.fn()} />)
    expect(screen.getByText('We collect your data.')).toBeInTheDocument()
  })

  it('calls onClose when close button is clicked', () => {
    const onClose = vi.fn()
    render(<PrivacyPolicy data={mockData} onClose={onClose} />)
    fireEvent.click(screen.getByRole('button', { name: /close/i }))
    expect(onClose).toHaveBeenCalledOnce()
  })

  it('calls onClose when backdrop is clicked', () => {
    const onClose = vi.fn()
    render(<PrivacyPolicy data={mockData} onClose={onClose} />)
    fireEvent.click(screen.getByTestId('privacy-backdrop'))
    expect(onClose).toHaveBeenCalledOnce()
  })

  it('does not call onClose when the inner panel is clicked', () => {
    const onClose = vi.fn()
    render(<PrivacyPolicy data={mockData} onClose={onClose} />)
    fireEvent.click(screen.getByTestId('privacy-panel'))
    expect(onClose).not.toHaveBeenCalled()
  })

  it('calls onClose when Escape key is pressed', () => {
    const onClose = vi.fn()
    render(<PrivacyPolicy data={mockData} onClose={onClose} />)
    fireEvent.keyDown(document, { key: 'Escape' })
    expect(onClose).toHaveBeenCalledOnce()
  })
})
