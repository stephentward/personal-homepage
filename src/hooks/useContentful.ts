import { useState, useEffect, useCallback } from 'react'
import { createClient } from 'contentful'
import type { SiteContent, HeroContent, AboutContent, ProjectContent, ContactContent, PrivacyPolicyContent } from '../types/contentful'

export function useContentful(): {
  data: SiteContent | null
  loading: boolean
  error: string | null
  retry: () => void
} {
  const [data, setData] = useState<SiteContent | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchContent = useCallback(async () => {
    setLoading(true)
    setError(null)

    const spaceId = import.meta.env.VITE_CONTENTFUL_SPACE_ID
    const accessToken = import.meta.env.VITE_CONTENTFUL_ACCESS_TOKEN

    if (!spaceId || !accessToken) {
      const msg = 'Missing env vars: VITE_CONTENTFUL_SPACE_ID and VITE_CONTENTFUL_ACCESS_TOKEN are required'
      console.error(msg)
      setError(msg)
      setLoading(false)
      return
    }

    const client = createClient({ space: spaceId, accessToken })

    try {
      const [heroRes, aboutRes, projectsRes, contactRes, privacyPolicyRes] = await Promise.all([
        client.getEntries({ content_type: 'hero', limit: 1 }),
        client.getEntries({ content_type: 'about', limit: 1 }),
        client.getEntries({ content_type: 'project' }),
        client.getEntries({ content_type: 'contact', limit: 1 }),
        client.getEntries({ content_type: 'privacyPolicy', limit: 1 }),
      ])

      if (!heroRes.items[0]) throw new Error('No hero entry found in Contentful. Publish a "hero" content type entry.')
      if (!aboutRes.items[0]) throw new Error('No about entry found in Contentful. Publish an "about" content type entry.')
      if (!contactRes.items[0]) throw new Error('No contact entry found in Contentful. Publish a "contact" content type entry.')
      if (!privacyPolicyRes.items[0]) throw new Error('No privacyPolicy entry found in Contentful. Publish a "privacyPolicy" content type entry.')

      const projects: ProjectContent[] = projectsRes.items
        .map((item) => ({ ...(item.fields as unknown as ProjectContent), id: item.sys.id }))
        .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))

      setData({
        hero: heroRes.items[0].fields as unknown as HeroContent,
        about: aboutRes.items[0].fields as unknown as AboutContent,
        projects,
        contact: contactRes.items[0].fields as unknown as ContactContent,
        privacyPolicy: privacyPolicyRes.items[0].fields as unknown as PrivacyPolicyContent,
      })
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unknown error fetching content'
      setError(msg)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchContent()
  }, [fetchContent])

  return { data, loading, error, retry: fetchContent }
}
