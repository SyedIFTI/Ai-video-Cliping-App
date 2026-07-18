// ============================================================
// FILE: src/components/landing/FinalCTA.tsx
// ============================================================
import { useVideoUrlInput } from '../../hooks/useVideoUrlInput'

export function FinalCTA() {
    const { url, setUrl, submit } = useVideoUrlInput()

    return (
        <section id="cta" className="px-4 py-16 md:px-6 md:py-24">
            <div className="relative mx-auto max-w-[1280px] overflow-hidden rounded-3xl p-6 text-center md:p-12 lg:p-16 bloom-orange glass-panel glass-panel-highlight">
                <div className="pointer-events-none absolute -top-1/2 -left-1/2 h-full w-full rotate-45 bg-gradient-to-br from-primary/10 to-transparent" />

                <h2 className="relative mb-4 font-display text-3xl font-bold tracking-tight text-on-surface md:text-4xl lg:text-5xl">
                    Ready to Go Viral?
                </h2>
                <p className="relative mx-auto mb-10 max-w-xl text-base text-on-surface-variant md:text-lg">
                    Join 10k+ creators saving 20+ hours a week on video editing. Start your journey
                    for free today.
                </p>

                <div className="relative z-10 mx-auto max-w-2xl rounded-2xl p-1.5 glass-panel md:p-2">
                    <div className="flex flex-col gap-2 md:flex-row">
                        <input
                            type="text"
                            value={url}
                            onChange={(e) => setUrl(e.target.value)}
                            onKeyDown={(e) => e.key === 'Enter' && submit()}
                            placeholder="Paste your link..."
                            className="flex-1 rounded-xl border-none bg-surface py-3.5 px-4 text-sm text-on-surface placeholder:text-on-surface-variant/50 focus:ring-2 focus:ring-primary-container focus:outline-none md:py-4 md:px-6 md:text-base"
                        />
                        <button
                            type="button"
                            onClick={submit}
                            className="rounded-xl bg-primary-container px-6 py-3.5 text-sm font-bold text-on-primary-container transition-all hover:scale-[1.02] active:scale-95 md:px-8 md:py-4 md:text-base"
                        >
                            Generate My Clips
                        </button>
                    </div>
                </div>

                <div className="relative mt-8 flex flex-wrap items-center justify-center gap-3 text-on-surface-variant/60 md:gap-6">
                    <span className="text-xs font-semibold tracking-tighter uppercase md:text-sm">
                        No Credit Card Required
                    </span>
                    <span className="hidden h-1.5 w-1.5 rounded-full bg-white/20 sm:block" />
                    <span className="text-xs font-semibold tracking-tighter uppercase md:text-sm">
                        15 Free Minutes Per Month
                    </span>
                </div>
            </div>
        </section>
    )
}