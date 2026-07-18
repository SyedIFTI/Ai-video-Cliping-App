// ============================================================
// FILE: src/components/landing/ReadyToShip.tsx
// ============================================================
import { Filter } from 'lucide-react'
import { DEMO_CLIPS } from '../../data/landingContent'
import { ClipCard } from './ClipCard'

interface ReadyToShipProps {
    id?: string
}

export function ReadyToShip({ id }: ReadyToShipProps) {
    return (
        <section id={id} className="relative px-4 py-16 md:px-6 md:py-24">
            <div className="mx-auto max-w-[1280px]">
                <div className="mb-10 flex flex-col items-start justify-between gap-4 md:flex-row md:items-end md:gap-6">
                    <div>
                        <h2 className="mb-2 font-display text-3xl font-bold tracking-tight text-on-surface md:text-4xl lg:text-5xl">
                            Ready to Ship
                        </h2>
                        <p className="text-base text-on-surface-variant md:text-lg">
                            Instant results from a sample 2-hour interview.
                        </p>
                    </div>
                    <button
                        type="button"
                        className="flex items-center gap-2 rounded-xl border border-white/10 px-4 py-2.5 text-sm font-semibold tracking-wide text-on-surface-variant transition-all hover:bg-white/5 hover:text-on-surface uppercase md:px-6 md:py-3"
                    >
                        <Filter className="h-4 w-4 md:h-5 md:w-5" />
                        <span>Sort by Virality</span>
                    </button>
                </div>

                <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
                    {DEMO_CLIPS.map((clip) => (
                        <ClipCard key={clip.id} {...clip} />
                    ))}
                </div>
            </div>
        </section>
    )
}