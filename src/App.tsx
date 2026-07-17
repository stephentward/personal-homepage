import { useState } from 'react'
import { useContentful } from './hooks/useContentful'
import { Navbar } from './components/Navbar'
import { Hero } from './components/Hero'
import { About } from './components/About'
import { Projects } from './components/Projects'
import { Contact } from './components/Contact'
import { SkeletonSection } from './components/SkeletonSection'
import { ErrorBanner } from './components/ErrorBanner'

export default function App() {
  const { data, loading, error, retry } = useContentful()
  const [dismissed, setDismissed] = useState(false)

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
          </>
        )}
      </main>
    </div>
  )
}
