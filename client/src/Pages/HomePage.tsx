// ============================================================
// FILE: src/pages/HomePage.tsx
// ============================================================
import { FinalCTA } from '../components/landing/FinalCTA'
import { HeroSection } from '../components/landing/HeroSection'
import { LandingFooter } from '../components/landing/LandingFooter'
import { ReadyToShip } from '../components/landing/ReadyToShip'
import { StudioSection } from '../components/landing/StudioSection'
import { TopNavBar } from '../components/landing/TopNavBar'
import VideoOptimization from '../components/landing/VideoOptimization'
import { ViralPipeline } from '../components/landing/ViralPipeline'

export default function HomePage() {
    return (
        <div className="min-h-svh bg-surface font-body text-on-surface">
            <TopNavBar />
            <main>
                <HeroSection />
                <ViralPipeline id="pipeline" />
                <ReadyToShip id="features" />
                <VideoOptimization/>
                <StudioSection id="studio" />
                <section id="pricing" className="sr-only" aria-hidden="true" />
                <FinalCTA />
            </main>
            <LandingFooter />
        </div>
    )
}