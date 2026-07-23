import type { Asset } from 'contentful'
import type { Document } from '@contentful/rich-text-types'

export type { Asset, Document }

export interface HeroContent {
  name: string
  tagline: string
  ctaLabel: string
  ctaUrl: string
}

export interface AboutContent {
  bio: Document
  photo?: Asset
}

export interface ProjectContent {
  id: string
  title: string
  description: string
  url: string
  image?: Asset
  order: number
}

export interface ContactContent {
  email: string
  githubUrl: string
  linkedinUrl: string
}

export interface PrivacyPolicyContent {
  title: string
  body: Document
}

export interface SiteContent {
  hero: HeroContent
  about: AboutContent
  projects: ProjectContent[]
  contact: ContactContent
  privacyPolicy: PrivacyPolicyContent
}
