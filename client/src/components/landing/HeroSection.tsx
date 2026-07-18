// ============================================================
// FILE: src/components/landing/HeroSection.tsx
// ============================================================
import { Link as LinkIcon } from 'lucide-react'
import { useVideoUrlInput } from '../../hooks/useVideoUrlInput'

export function HeroSection() {
 const { url, setUrl, submit } = useVideoUrlInput()

 
   
    return (
        <header className="relative overflow-hidden px-4 pb-16 pt-32 md:px-6 md:pb-24 md:pt-40 lg:pb-32">
            {/* Background glow */}
            <div className="absolute top-1/4 left-1/4 -z-10 h-[500px] w-[500px] rounded-full bg-primary/10 blur-[120px]" />
            <div className="absolute right-1/4 bottom-1/4 -z-10 h-[600px] w-[600px] rounded-full bg-primary-container/5 blur-[150px]" />

            <div className="relative mx-auto max-w-[1280px] text-center">
                {/* Badge */}
                <div className="glass-panel mb-6 inline-flex items-center gap-2 rounded-full border border-primary/20 px-4 py-1.5 md:mb-8">
                    <span className="h-2 w-2 animate-pulse rounded-full bg-primary-container" />
                    <span className="text-xs font-semibold tracking-widest text-primary uppercase md:text-sm">
                        Now Powered by GPT-4 Vision
                    </span>
                </div>

                {/* Heading */}
                <h1 className="mx-auto mb-4 max-w-4xl font-display text-4xl font-bold leading-tight tracking-tight text-on-surface md:text-5xl lg:text-6xl">
                    Turn Long Videos Into <br className="hidden sm:block" />
                    <span className="text-glow text-primary">Viral Hits</span>
                </h1>

                {/* Subtitle */}
                <p className="mx-auto mb-10 max-w-2xl text-base leading-relaxed text-on-surface-variant md:text-lg">
                    AI-powered clip generation, auto-reframing, and virality scoring for YouTube,
                    Twitch, and Drive content.
                </p>

                {/* Input + CTA */}
                <div className="relative z-20 mx-auto max-w-3xl rounded-2xl p-1.5 md:p-2 bloom-orange glass-panel glass-panel-highlight">
                    <div className="flex flex-col gap-2 md:flex-row">
                        <div className="relative flex-1">
                            <LinkIcon className="absolute top-1/2 left-4 h-5 w-5 -translate-y-1/2 text-on-surface-variant" />
                            <input
                                type="text"
                                value={url}
                                onChange={(e) => setUrl(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && submit()}
                                placeholder="Paste YouTube, Twitch, or Drive URL..."
                                className="w-full rounded-xl border-none bg-surface-container-lowest py-3.5 pr-4 pl-11 text-sm text-on-surface placeholder:text-on-surface-variant/50 focus:ring-2 focus:ring-primary-container focus:outline-none md:py-4 md:pl-12 md:text-base"
                            
                            />
                        </div>
                        <button
                            type="button"
                            onClick={submit}
                            className="rounded-xl bg-primary-container px-6 py-3.5 font-display text-sm font-bold text-on-primary-container transition-all hover:brightness-110 active:scale-95 md:px-8 md:py-4 md:text-base"
                        >
                            Generate Clips
                        </button>
                    </div>
                </div>

                {/* Decorative floating previews – hidden on small screens, shown on large */}
                <div className="pointer-events-none absolute inset-0 -z-10 hidden overflow-visible xl:block">
                    {/* Left card */}
                    <div
                        className="floating glass-panel absolute left-0 top-1/2 w-44 -translate-y-1/2 -translate-x-1/3 overflow-hidden rounded-2xl p-1 shadow-2xl"
                        style={{ animationDelay: '-1s' }}
                    >
                        <div className="relative aspect-[9/16] w-full overflow-hidden rounded-xl bg-surface-container-high">
                            <div className="absolute inset-0 bg-cover bg-center opacity-80"
                                style={{ backgroundImage: 'url(https://lh3.googleusercontent.com/aida-public/AB6AXuAOoin-ycfI6S4QaZDA0-5y6nhqzWRCiKxbwOtqF_VqDo6Z2LlI27LwRjUvB-D-BpVXHnKYjg6q__XRxQqQKvepBiFkPmf0-qta-dVH0XTAd6qrFbHEBTiefEakyYGkrLENgyAdCGIP5QJdyPJtoOmGNCc78y1b4GCuLB5Ccd8qx142HyVSX-8ofSnicg6puQuBk5rF6-PZ3CnGjJzrss9zQGvXfKbEi4bOS29IKRYEUGmHxbLPvOS0S1VO3EHqv4oEwK9BwfolyTU)' }}
                            />
                            <div className="absolute top-2 right-2 rounded-lg bg-primary-container/90 px-2 py-0.5 text-[10px] font-bold text-on-primary-container">
                                92/100
                            </div>
                            <div className="absolute right-2 bottom-2 left-2 h-1 overflow-hidden rounded-full bg-white/20">
                                <div className="shimmer-bar h-full w-2/3" />
                            </div>
                        </div>
                    </div>

                    {/* Right card */}
                    <div
                        className="floating glass-panel absolute right-0 bottom-0 w-52 translate-x-1/3 translate-y-1/4 overflow-hidden rounded-2xl p-1 shadow-2xl"
                        style={{ animationDelay: '-3s' }}
                    >
                        <div className="relative aspect-[9/16] w-full overflow-hidden rounded-xl bg-surface-container-high">
                            <div className="absolute inset-0 bg-cover bg-center opacity-80"
                                style={{ backgroundImage: 'url(https://lh3.googleusercontent.com/aida-public/AB6AXuBUVfdLbHzJjGHRwZcL1-1_RrU9T0QleydemGFN8L-1awprWJGENZUKT1ITa8z_WcmqdTpkAE2n4_G4wJqsZ1aB2OZJKD7-fQJPbjqOEpge-QTgy3Cu_d7_Rp_3YG-L8Jdearjd-fuvmA6d0IgBO_PKEKPITcLfV5TU-MlO_s-ExiKgTVBw9pA9ZE7JROecGwo3fJt7xoWgvo9big0lF73PW82Kp8-4BDmJs55bLTJ9vieEsr0IZcSKqpaOKc0xjcCV9BkZruy92w8)' }}
                            />
                            <div className="absolute top-2 right-2 rounded-lg bg-primary-container/90 px-2 py-0.5 text-[10px] font-bold text-on-primary-container">
                                98/100
                            </div>
                            <div className="absolute right-4 bottom-4 left-4 text-left">
                                <div className="mb-2 h-1 w-12 bg-primary-container" />
                                <div className="text-[10px] font-bold text-white/50 uppercase">
                                    Auto-Reframe Active
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </header>
    )
}