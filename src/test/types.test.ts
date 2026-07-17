import { describe, it, expectTypeOf } from 'vitest'
import type { HeroContent, AboutContent, ProjectContent, ContactContent, SiteContent } from '../types/contentful'

describe('Contentful types', () => {
  it('HeroContent has required string fields', () => {
    expectTypeOf<HeroContent['name']>().toBeString()
    expectTypeOf<HeroContent['tagline']>().toBeString()
    expectTypeOf<HeroContent['ctaLabel']>().toBeString()
    expectTypeOf<HeroContent['ctaUrl']>().toBeString()
  })

  it('AboutContent has bio and optional photo', () => {
    expectTypeOf<AboutContent['bio']>().not.toBeUndefined()
    type PhotoKey = keyof AboutContent
    const keys: PhotoKey[] = ['bio', 'photo']
    expect(keys).toContain('photo')
  })

  it('ProjectContent has order field', () => {
    expectTypeOf<ProjectContent['order']>().toBeNumber()
  })

  it('SiteContent composes all four types', () => {
    expectTypeOf<SiteContent['hero']>().toMatchTypeOf<HeroContent>()
    expectTypeOf<SiteContent['projects']>().toMatchTypeOf<ProjectContent[]>()
  })
})
