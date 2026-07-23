# Privacy Policy Page — Design Spec

**Date:** 2026-07-23  
**Status:** Approved

## Summary

Add a `/privacy-policy` route to the personal homepage. Because the app is a Vite + React SPA with no router, the route is handled by SPA rewrites (Vercel + Vite dev server). When the path matches `/privacy-policy`, a modal overlay opens automatically. The page content (title + body) is managed in Contentful.

---

## Contentful Content Type

**Content type ID:** `privacyPolicy`

Fields:
| Field   | ID    | Type       | Required |
|---------|-------|------------|----------|
| Title   | title | Short text | Yes      |
| Body    | body  | Rich text  | Yes      |

A single entry is published. No validation rules beyond required.

---

## TypeScript Types

New interface added to `src/types/contentful.ts`:

```ts
export interface PrivacyPolicyContent {
  title: string
  body: Document
}
```

`SiteContent` gains a new field:

```ts
privacyPolicy: PrivacyPolicyContent
```

---

## Data Fetching

`src/hooks/useContentful.ts` adds `privacyPolicy` to the existing `Promise.all`:

- Query: `content_type: 'privacyPolicy'`, `limit: 1`
- Throws if no entry found: `'No privacyPolicy entry found in Contentful.'`
- Maps `items[0].fields` to `PrivacyPolicyContent`
- Added to `setData(...)` alongside the existing fields

---

## Routing

**Dev server (`vite.config.ts`):**

```ts
server: {
  proxy: {},
},
// Add rewrite so /privacy-policy serves index.html
```

Via Vite's `server.historyApiFallback` or a custom middleware rewrite:

```ts
server: {
  historyApiFallback: {
    rewrites: [{ from: /^\/privacy-policy$/, to: '/index.html' }],
  },
}
```

**Production (`vercel.json`):**

```json
{
  "rewrites": [
    { "source": "/privacy-policy", "destination": "/index.html" }
  ]
}
```

**`App.tsx` routing logic:**

- On mount, read `window.location.pathname`
- If `=== '/privacy-policy'`, set `showPrivacyPolicy` state to `true`
- When modal closes, call `window.history.pushState({}, '', '/')` to restore the root path

---

## Components

### `PrivacyPolicy` component (`src/components/PrivacyPolicy.tsx`)

Props:
```ts
interface Props {
  data: PrivacyPolicyContent
  onClose: () => void
}
```

Behaviour:
- Full-screen fixed overlay, `z-50`, semi-transparent dark backdrop
- Inner scrollable panel (max-width constrained, centered, white background)
- Renders `data.title` as an `<h1>`
- Renders `data.body` via `documentToReactComponents` from `@contentful/rich-text-react-renderer`
- Close button (×) in top-right corner calls `onClose`
- Clicking the backdrop calls `onClose`
- Traps scroll on the body while open (via `overflow-hidden` on `document.body`)

### Footer link (in `App.tsx`)

A minimal `<footer>` below the `<Contact>` section inside `<main>`:

```tsx
<footer className="text-center py-6 text-sm text-gray-400">
  <a href="/privacy-policy" className="hover:text-gray-600 transition-colors">
    Privacy Policy
  </a>
</footer>
```

---

## App.tsx changes

1. Add `showPrivacyPolicy` state (boolean, default `false`)
2. `useEffect` on mount: if `window.location.pathname === '/privacy-policy'`, set to `true`
3. `handleClosePrivacyPolicy`: sets state to `false`, calls `window.history.pushState({}, '', '/')`
4. Render `<PrivacyPolicy>` conditionally when `data` is loaded and `showPrivacyPolicy` is `true`
5. Add footer link below `<Contact>`

---

## Out of Scope

- Multiple privacy policy versions / history
- Locale / i18n
- Any other new routes
