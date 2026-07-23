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
              <button
                className="hover:text-gray-600 transition-colors cursor-pointer"
                onClick={() => {
                  window.history.pushState({}, '', '/privacy-policy')
                  setShowPrivacyPolicy(true)
                }}
              >
                Privacy Policy
              </button>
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
