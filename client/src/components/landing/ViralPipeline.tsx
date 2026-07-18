// ============================================================
// FILE: src/components/landing/ViralPipeline.tsx
// ============================================================
import { Brain, Crop, Link, Rocket } from 'lucide-react'
import { PIPELINE_STEPS } from '../../data/landingContent'

const ICONS = {
    link: Link,
    brain: Brain,
    crop: Crop,
    rocket: Rocket,
} as const

interface ViralPipelineProps {
    id?: string
}

export function ViralPipeline({ id }: ViralPipelineProps) {
    return (
        <section id={id} className="bg-surface-container-lowest px-4 py-16 md:px-6 md:py-24">
            <div className="mx-auto max-w-[1280px]">
                <div className="mb-12 text-center md:mb-16">
                    <h2 className="mb-3 font-display text-3xl font-bold tracking-tight text-on-surface md:text-4xl lg:text-5xl">
                        The Viral Pipeline
                    </h2>
                    <p className="text-base text-on-surface-variant md:text-lg">
                        How our AI transforms hours into minutes of gold.
                    </p>
                </div>

                <div className="relative grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4">
                    {/* Decorative connecting line – hidden on mobile, shown on large screens */}
                    <div className="absolute top-1/2 left-0 -z-10 hidden h-[2px] w-full -translate-y-1/2 lg:block">
                        <div className="h-full w-full bg-gradient-to-r from-transparent via-primary/30 to-transparent" />
                    </div>

                    {PIPELINE_STEPS.map((step, index) => {
                        const Icon = ICONS[step.icon]
                        return (
                            <div
                                key={step.title}
                                className="group flex flex-col items-center text-center"
                            >
                                <div className="glass-panel glass-panel-highlight mb-4 flex h-16 w-16 items-center justify-center rounded-2xl transition-all duration-500 group-hover:border-primary/50 md:h-20 md:w-20">
                                    <Icon className="h-8 w-8 text-primary md:h-10 md:w-10" />
                                </div>
                                <h4 className="mb-1 font-display text-base font-semibold md:text-lg">
                                    {step.title}
                                </h4>
                                <p className="text-xs font-semibold tracking-wide text-on-surface-variant uppercase md:text-sm">
                                    {step.description}
                                </p>
                                {/* Mobile step indicator */}
                                {index < PIPELINE_STEPS.length - 1 && (
                                    <div className="mt-3 hidden h-px w-12 bg-primary/20 sm:block lg:hidden" />
                                )}
                            </div>
                        )
                    })}
                </div>
            </div>
        </section>
    )
}