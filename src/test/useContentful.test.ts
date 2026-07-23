import { describe, it, expect, vi, beforeEach } from 'vitest'
import { renderHook, waitFor } from '@testing-library/react'
import { useContentful } from '../hooks/useContentful'

const mockHeroEntry = {
  fields: { name: 'Jane Doe', tagline: 'Hello world', ctaLabel: 'Contact', ctaUrl: '#contact' },
}
const mockAboutEntry = {
  fields: { bio: { nodeType: 'document', content: [] }, photo: undefined },
}
const mockProjectEntry = {
  sys: { id: 'test-id-1' },
  fields: { title: 'Project 1', description: 'Desc', url: 'https://example.com', image: undefined, order: 1 },
}
const mockContactEntry = {
  fields: { email: 'jane@example.com', githubUrl: 'https://github.com/jane', linkedinUrl: 'https://linkedin.com/in/jane' },
}
const mockPrivacyPolicyEntry = {
  fields: { title: 'Privacy Policy', body: { nodeType: 'document', content: [] } },
}

const mockGetEntries = vi.fn()

vi.mock('contentful', () => ({
  createClient: () => ({ getEntries: mockGetEntries }),
}))

beforeEach(() => {
  vi.stubEnv('VITE_CONTENTFUL_SPACE_ID', 'test-space')
  vi.stubEnv('VITE_CONTENTFUL_ACCESS_TOKEN', 'test-token')
  mockGetEntries.mockReset()
})

describe('useContentful', () => {
  it('returns loading=true initially', () => {
    mockGetEntries.mockResolvedValue({ items: [mockHeroEntry] })
    const { result } = renderHook(() => useContentful())
    expect(result.current.loading).toBe(true)
    expect(result.current.data).toBeNull()
    expect(result.current.error).toBeNull()
  })

  it('returns data after successful fetch', async () => {
    mockGetEntries
      .mockResolvedValueOnce({ items: [mockHeroEntry] })
      .mockResolvedValueOnce({ items: [mockAboutEntry] })
      .mockResolvedValueOnce({ items: [mockProjectEntry] })
      .mockResolvedValueOnce({ items: [mockContactEntry] })
      .mockResolvedValueOnce({ items: [mockPrivacyPolicyEntry] })

    const { result } = renderHook(() => useContentful())

    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(result.current.error).toBeNull()
    expect(result.current.data?.hero.name).toBe('Jane Doe')
    expect(result.current.data?.projects).toHaveLength(1)
    expect(result.current.data?.projects[0].title).toBe('Project 1')
    expect(result.current.data?.privacyPolicy.title).toBe('Privacy Policy')
  })

  it('sets error when privacyPolicy entry is missing', async () => {
    mockGetEntries
      .mockResolvedValueOnce({ items: [mockHeroEntry] })
      .mockResolvedValueOnce({ items: [mockAboutEntry] })
      .mockResolvedValueOnce({ items: [mockProjectEntry] })
      .mockResolvedValueOnce({ items: [mockContactEntry] })
      .mockResolvedValueOnce({ items: [] })

    const { result } = renderHook(() => useContentful())
    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(result.current.error).toMatch(/privacyPolicy/)
  })

  it('sets error string when fetch throws', async () => {
    mockGetEntries.mockRejectedValue(new Error('Network failure'))
    const { result } = renderHook(() => useContentful())
    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(result.current.error).toBe('Network failure')
    expect(result.current.data).toBeNull()
  })

  it('sets error when env vars are missing', async () => {
    vi.stubEnv('VITE_CONTENTFUL_SPACE_ID', '')
    vi.stubEnv('VITE_CONTENTFUL_ACCESS_TOKEN', '')
    const { result } = renderHook(() => useContentful())
    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(result.current.error).toMatch(/VITE_CONTENTFUL_SPACE_ID/)
  })

  it('projects are sorted by order field ascending', async () => {
    const projectA = { sys: { id: 'test-id-2' }, fields: { title: 'B', description: '', url: '', image: undefined, order: 2 } }
    const projectB = { sys: { id: 'test-id-1' }, fields: { title: 'A', description: '', url: '', image: undefined, order: 1 } }
    mockGetEntries
      .mockResolvedValueOnce({ items: [mockHeroEntry] })
      .mockResolvedValueOnce({ items: [mockAboutEntry] })
      .mockResolvedValueOnce({ items: [projectA, projectB] })
      .mockResolvedValueOnce({ items: [mockContactEntry] })
      .mockResolvedValueOnce({ items: [mockPrivacyPolicyEntry] })

    const { result } = renderHook(() => useContentful())
    await waitFor(() => expect(result.current.loading).toBe(false))
    expect(result.current.data?.projects[0].title).toBe('A')
    expect(result.current.data?.projects[1].title).toBe('B')
  })
})
