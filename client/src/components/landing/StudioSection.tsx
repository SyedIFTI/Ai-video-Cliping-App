// ============================================================
// FILE: src/components/landing/StudioSection.tsx
// ============================================================
import { Check, Film, Grid3x3, Music, PlayCircle, SkipBack, SkipForward, Subtitles } from 'lucide-react'
import { STUDIO_FEATURES, STUDIO_MOCKUP_IMAGE } from '../../data/landingContent'

interface StudioSectionProps {
    id?: string
}

export function StudioSection({ id }: StudioSectionProps) {
    return (
        <section id={id} className="relative overflow-hidden px-4 py-16 md:px-6 md:py-24">
            {/* Background glow */}
            <div className="absolute top-1/2 -right-20 -z-10 h-[600px] w-[600px] -translate-y-1/2 rounded-full bg-primary/5 blur-[180px] md:h-[800px] md:w-[800px]" />

            <div className="mx-auto max-w-[1280px]">
                <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
                    {/* Left: Features */}
                    <div>
                        <h2 className="mb-4 font-display text-3xl font-bold tracking-tight text-on-surface md:text-4xl lg:text-5xl">
                            Refine Your Viral Vision
                        </h2>
                        <p className="mb-8 text-base leading-relaxed text-on-surface-variant md:text-lg">
                            The AI does the heavy lifting, but the final touch is yours. Our Studio
                            editor is built for creators who need precision and speed.
                        </p>
                        <ul className="space-y-5">
                            {STUDIO_FEATURES.map((feature) => (
                                <li key={feature.title} className="flex gap-3 md:gap-4">
                                    <div className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-primary md:h-8 md:w-8">
                                        <Check className="h-4 w-4 text-orange-500 md:h-5 md:w-5" />
                                    </div>
                                    <div>
                                        <h5 className="text-base font-bold md:text-base">
                                            {feature.title}
                                        </h5>
                                        <p className="text-sm font-semibold tracking-wide text-on-surface-variant md:text-sm">
                                            {feature.description}
                                        </p>
                                    </div>
                                </li>
                            ))}
                        </ul>
                    </div>

                    {/* Right: Mockup */}
                    <div className="relative">
                        <div className="glass-panel glass-panel-highlight flex aspect-video flex-col overflow-hidden rounded-2xl p-1.5 shadow-2xl md:aspect-[4/3] md:p-2">
                            {/* Mockup header */}
                            <div className="flex h-9 items-center gap-3 border-b border-white/10 bg-white/5 px-3 md:h-10 md:gap-4 md:px-4">
                                <div className="flex gap-1.5">
                                    <div className="h-2 w-2 rounded-full bg-red-500/50" />
                                    <div className="h-2 w-2 rounded-full bg-yellow-500/50" />
                                    <div className="h-2 w-2 rounded-full bg-green-500/50" />
                                </div>
                                <div className="h-4 w-px bg-white/10" />
                                <div className="truncate text-[9px] font-medium tracking-widest text-white/40 uppercase md:text-[10px]">
                                    Studio Editor - Clip_042.mp4
                                </div>
                            </div>

                            {/* Mockup body */}
                            <div className="flex flex-1 overflow-hidden">
                                {/* Side toolbar */}
                                <div className="flex w-12 flex-col items-center gap-4 border-r border-white/5 bg-black/20 py-4 md:w-16 md:gap-6 md:py-6">
                                    <Grid3x3 className="h-4 w-4 cursor-pointer text-white/30 transition-colors hover:text-primary md:h-5 md:w-5" />
                                    <Film className="h-4 w-4 cursor-pointer text-primary md:h-5 md:w-5" />
                                    <Subtitles className="h-4 w-4 cursor-pointer text-white/30 transition-colors hover:text-primary md:h-5 md:w-5" />
                                    <Music className="h-4 w-4 cursor-pointer text-white/30 transition-colors hover:text-primary md:h-5 md:w-5" />
                                </div>

                                {/* Preview area */}
                                <div className="relative flex flex-1 items-center justify-center overflow-hidden bg-surface p-2 md:p-4">
                                    <div
                                        className="h-full w-full rounded-lg bg-cover bg-center"
                                        style={{ backgroundImage: `url('${STUDIO_MOCKUP_IMAGE}')` }}
                                    />
                                    {/* Playback controls */}
                                    <div className="absolute bottom-3 left-1/2 flex -translate-x-1/2 items-center gap-2 rounded-full border border-white/10 bg-black/80 px-3 py-1.5 backdrop-blur-md md:bottom-6 md:gap-3 md:px-4 md:py-2 lg:bottom-8 lg:gap-4 lg:px-6 lg:py-3">
                                        <SkipBack className="h-4 w-4 text-white/60 md:h-5 md:w-5" />
                                        <PlayCircle className="h-6 w-6 text-primary md:h-7 md:w-7 lg:h-8 lg:w-8" />
                                        <SkipForward className="h-4 w-4 text-white/60 md:h-5 md:w-5" />
                                    </div>
                                </div>
                            </div>

                            {/* Timeline + markers */}
                            <div className="h-24 border-t border-white/10 bg-black/40 p-2 md:h-28 md:p-3 lg:h-32 lg:p-4">
                                <div className="flex h-full flex-col gap-2">
                                    <div className="relative h-1 rounded-full bg-white/10">
                                        <div className="absolute top-0 left-0 h-full w-1/3 rounded-full bg-primary-container shadow-[0_0_10px_#ff6b00]" />
                                        <div className="absolute top-1/2 left-1/3 h-2.5 w-2.5 -translate-y-1/2 rounded-full border-2 border-primary-container bg-white shadow-xl md:h-3 md:w-3" />
                                    </div>
                                    <div className="grid flex-1 grid-cols-2 gap-1.5 md:grid-cols-4 md:gap-2">
                                        {['INTRO', 'MAIN_POINT', 'REACTION', 'OUTRO'].map(
                                            (label, index) => (
                                                <div
                                                    key={label}
                                                    className={`flex items-center justify-center rounded-lg border text-[8px] font-bold md:text-[10px] ${index === 1
                                                            ? 'border-primary/60 bg-primary/40'
                                                            : index === 0 || index === 2
                                                                ? 'border-primary/30 bg-primary/20'
                                                                : 'border-primary/20 bg-primary/10'
                                                        }`}
                                                >
                                                    {label}
                                                </div>
                                            )
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    )
}