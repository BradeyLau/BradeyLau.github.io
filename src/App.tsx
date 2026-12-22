import AboutSection from './components/AboutSection'
import Hero from './components/Hero'
import SiteShell from './components/SiteShell'
import { useColorScheme } from './hooks/useColorScheme'

export default function App() {
  const mode = useColorScheme()

  return (
    <SiteShell page="home">
      <Hero />
      <main>
        <AboutSection mode={mode} />
      </main>
    </SiteShell>
  )
}
