# Privacy Policy Page Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a `/privacy-policy` route that opens a modal overlay with content managed in Contentful.

**Architecture:** A `privacyPolicy` Contentful content type is fetched alongside existing content in `useContentful`. `App.tsx` checks `window.location.pathname` on mount and opens a `PrivacyPolicy` modal component when it equals `/privacy-policy`. A `vercel.json` rewrite serves `index.html` for that path in production.

**Tech Stack:** React 19, TypeScript, Tailwind CSS v4, Contentful SDK v11, `@contentful/rich-text-react-renderer`, Vitest + Testing Library

## Global Constraints

- Tailwind v4 (utility-first, no `tailwind.config.js`)
- React 19 (`use client` patterns not needed — standard hooks)
- No router library — routing is via `window.location.pathname` + `window.history.pushState`
- Follow existing component patterns: named exports, props interface inline or as local `interface Props`
- Follow existing test patterns: `vi.mock`, `@testing-library/react`, `vitest`
- All Contentful content type IDs use camelCase: `privacyPolicy`
- Run tests with: `npm test`
- TypeScript check: `npx tsc --noEmit`

---

### Task 1: Add `PrivacyPolicyContent` type and extend `SiteContent`

**Files:**
- Modify: `src/types/contentful.ts`

**Interfaces:**
- Produces: `PrivacyPolicyContent` interface, `SiteContent.privacyPolicy` field — consumed by Tasks 2, 3, 4

- [ ] **Step 1: Add the interface and extend `SiteContent`**

Open `src/types/contentful.ts`. Add `PrivacyPolicyContent` and the new field on `SiteContent`:

```ts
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
```

- [ ] **Step 2: Verify TypeScript compiles**

```bash
npx tsc --noEmit
```

Expected: no errors (other files that use `SiteContent` will error until Tasks 2 and 3 are complete — that is expected and fine at this stage; if you want a clean check, complete Tasks 1–3 before running this).

- [ ] **Step 3: Commit**

```bash
git add src/types/contentful.ts
git commit -m "feat: add PrivacyPolicyContent type and extend SiteContent"
```

---

### Task 2: Fetch `privacyPolicy` in `useContentful`

**Files:**
- Modify: `src/hooks/useContentful.ts`
- Modify: `src/test/useContentful.test.ts`

**Interfaces:**
- Consumes: `PrivacyPolicyContent` from Task 1
- Produces: `data.privacyPolicy: PrivacyPolicyContent` — consumed by Tasks 3 and 4

- [ ] **Step 1: Write the failing tests**

Open `src/test/useContentful.test.ts`. Add a `mockPrivacyPolicyEntry` fixture and update the existing `'returns data after successful fetch'` test, plus add a new error test. Replace the full file:

```ts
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
```

- [ ] **Step 2: Run tests to verify they fail**

```bash
npm test -- useContentful
```

Expected: `'returns data after successful fetch'` and `'sets error when privacyPolicy entry is missing'` fail because the hook doesn't fetch `privacyPolicy` yet.

- [ ] **Step 3: Update `useContentful` to fetch `privacyPolicy`**

Replace `src/hooks/useContentful.ts` with:

```ts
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
```

- [ ] **Step 4: Run tests to verify they pass**

```bash
npm test -- useContentful
```

Expected: all 6 tests pass.

- [ ] **Step 5: Commit**

```bash
git add src/hooks/useContentful.ts src/test/useContentful.test.ts
git commit -m "feat: fetch privacyPolicy content from Contentful"
```

---

### Task 3: Build the `PrivacyPolicy` modal component

**Files:**
- Create: `src/components/PrivacyPolicy.tsx`
- Create: `src/test/PrivacyPolicy.test.tsx`

**Interfaces:**
- Consumes: `PrivacyPolicyContent` from Task 1
- Produces: `<PrivacyPolicy data={...} onClose={fn} />` — consumed by Task 4

- [ ] **Step 1: Write the failing tests**

Create `src/test/PrivacyPolicy.test.tsx`:

```tsx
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
})
```

- [ ] **Step 2: Run tests to verify they fail**

```bash
npm test -- PrivacyPolicy
```

Expected: all 5 tests fail — component does not exist yet.

- [ ] **Step 3: Create the component**

Create `src/components/PrivacyPolicy.tsx`:

```tsx
import { useEffect } from 'react'
import { documentToReactComponents } from '@contentful/rich-text-react-renderer'
import type { PrivacyPolicyContent } from '../types/contentful'

interface Props {
  data: PrivacyPolicyContent
  onClose: () => void
}

export function PrivacyPolicy({ data, onClose }: Props) {
  useEffect(() => {
    document.body.classList.add('overflow-hidden')
    return () => document.body.classList.remove('overflow-hidden')
  }, [])

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/60 overflow-y-auto py-12 px-4"
      data-testid="privacy-backdrop"
      onClick={onClose}
    >
      <div
        className="relative bg-white rounded-lg shadow-xl max-w-2xl w-full p-8"
        data-testid="privacy-panel"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          aria-label="Close"
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-700 transition-colors text-2xl leading-none"
        >
          &times;
        </button>
        <h1 className="text-2xl font-bold text-gray-900 mb-6">{data.title}</h1>
        <div className="prose prose-gray max-w-none text-gray-700 space-y-4">
          {documentToReactComponents(data.body)}
        </div>
      </div>
    </div>
  )
}
```

- [ ] **Step 4: Run tests to verify they pass**

```bash
npm test -- PrivacyPolicy
```

Expected: all 5 tests pass.

- [ ] **Step 5: Commit**

```bash
git add src/components/PrivacyPolicy.tsx src/test/PrivacyPolicy.test.tsx
git commit -m "feat: add PrivacyPolicy modal component"
```

---

### Task 4: Wire routing and footer into `App.tsx`

**Files:**
- Modify: `src/App.tsx`
- Modify: `src/test/App.test.tsx`

**Interfaces:**
- Consumes: `<PrivacyPolicy>` from Task 3, `data.privacyPolicy` from Task 2

- [ ] **Step 1: Write the failing tests**

Replace `src/test/App.test.tsx` with:

```tsx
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

  it('renders a Privacy Policy footer link', () => {
    render(<App />)
    expect(screen.getByRole('link', { name: /privacy policy/i })).toHaveAttribute('href', '/privacy-policy')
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
```

- [ ] **Step 2: Run tests to verify they fail**

```bash
npm test -- App.test
```

Expected: `'renders a Privacy Policy footer link'`, `'opens privacy policy modal when pathname is /privacy-policy'`, `'closes the privacy policy modal...'` fail.

- [ ] **Step 3: Update `App.tsx`**

Replace `src/App.tsx` with:

```tsx
import { useState, useEffect } from 'react'
import { useContentful } from './hooks/useContentful'
import { Navbar } from './components/Navbar'
import { Hero } from './components/Hero'
import { About } from './components/About'
import { Projects } from './components/Projects'
import { Contact } from './components/Contact'
import { PrivacyPolicy } from './components/PrivacyPolicy'
import { SkeletonSection } from './components/SkeletonSection'
import { ErrorBanner } from './components/ErrorBanner'

export default function App() {
  const { data, error, retry } = useContentful()
  const [dismissed, setDismissed] = useState(false)
  const [showPrivacyPolicy, setShowPrivacyPolicy] = useState(false)

  useEffect(() => {
    if (window.location.pathname === '/privacy-policy') {
      setShowPrivacyPolicy(true)
    }
  }, [])

  function handleClosePrivacyPolicy() {
    setShowPrivacyPolicy(false)
    window.history.pushState({}, '', '/')
  }

  return (
    <div className="min-h-screen bg-white text-gray-900">
      <Navbar />
      {error && !dismissed && (
        <div className="pt-16">
          <ErrorBanner message={error} onRetry={() => { setDismissed(false); retry() }} onDismiss={() => setDismissed(true)} />
        </div>
      )}
      <main>
        {!data ? (
          <>
            <SkeletonSection />
            <SkeletonSection />
            <SkeletonSection />
            <SkeletonSection />
          </>
        ) : (
          <>
            <Hero data={data.hero} />
            <About data={data.about} />
            <Projects data={data.projects} />
            <Contact data={data.contact} />
            <footer className="text-center py-6 text-sm text-gray-400">
              <a href="/privacy-policy" className="hover:text-gray-600 transition-colors">
                Privacy Policy
              </a>
            </footer>
          </>
        )}
      </main>
      {data && showPrivacyPolicy && (
        <PrivacyPolicy data={data.privacyPolicy} onClose={handleClosePrivacyPolicy} />
      )}
    </div>
  )
}
```

- [ ] **Step 4: Run tests to verify they pass**

```bash
npm test -- App.test
```

Expected: all 7 tests pass.

- [ ] **Step 5: Run full test suite**

```bash
npm test
```

Expected: all tests pass.

- [ ] **Step 6: TypeScript check**

```bash
npx tsc --noEmit
```

Expected: no errors.

- [ ] **Step 7: Commit**

```bash
git add src/App.tsx src/test/App.test.tsx
git commit -m "feat: wire privacy policy modal and footer link into App"
```

---

### Task 5: Add Vercel production rewrite

**Files:**
- Create: `vercel.json`

**Interfaces:**
- No code interfaces — deployment config only

- [ ] **Step 1: Create `vercel.json`**

Create `/Users/stephen.ward/personal-homepage/vercel.json`:

```json
{
  "rewrites": [
    { "source": "/privacy-policy", "destination": "/index.html" }
  ]
}
```

- [ ] **Step 2: Verify the file is valid JSON**

```bash
node -e "require('./vercel.json')" && echo "valid"
```

Expected: `valid`

- [ ] **Step 3: Commit**

```bash
git add vercel.json
git commit -m "feat: add Vercel rewrite for /privacy-policy SPA route"
```

---

### Task 6: Create the Contentful content type

This task is performed manually in the Contentful web app (or via the Contentful CLI / Management API if preferred).

- [ ] **Step 1: Open Contentful > Content model > Add content type**

  - **Name:** Privacy Policy
  - **API identifier:** `privacyPolicy`

- [ ] **Step 2: Add field — Title**

  - Type: Short text
  - Name: Title
  - Field ID: `title`
  - Required: Yes

- [ ] **Step 3: Add field — Body**

  - Type: Rich text
  - Name: Body
  - Field ID: `body`
  - Required: Yes

- [ ] **Step 4: Save and activate the content type**

- [ ] **Step 5: Create an entry**

  Navigate to Content > Add entry > Privacy Policy. Fill in a title (e.g., "Privacy Policy") and a body, then publish.

- [ ] **Step 6: Verify the app loads correctly**

  Run `npm run dev`, open `http://localhost:5173`, and confirm the page loads without error. Navigate to `http://localhost:5173/privacy-policy` and confirm the modal opens with your content.
