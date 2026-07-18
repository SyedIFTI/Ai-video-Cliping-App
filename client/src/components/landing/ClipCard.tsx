// ============================================================
// FILE: src/components/landing/ClipCard.tsx
// ============================================================
interface ClipCardProps {
    image: string
    badge: string
    score: number
    quote: string
    duration: string
}

export function ClipCard({ image, badge, score, quote, duration }: ClipCardProps) {
    return (
        <div className="group overflow-hidden rounded-2xl border border-white/5 bg-surface-container-low transition-all hover:border-white/20 hover:shadow-2xl">
            <div className="relative aspect-video overflow-hidden bg-surface-container-high">
                <div
                    className="h-full w-full bg-cover bg-center transition-transform duration-500 group-hover:scale-105"
                    style={{ backgroundImage: `url('${image}')` }}
                />
                <div className="absolute top-3 left-3 rounded-lg bg-primary-container/90 px-3 py-1 text-[10px] font-bold text-on-primary-container uppercase">
                    {badge}
                </div>
                <div className="absolute top-3 right-3 rounded-lg bg-black/60 px-2.5 py-1 text-xs font-bold text-white/90 backdrop-blur-sm">
                    {score}/100
                </div>
                <div className="absolute right-3 bottom-3 rounded-lg bg-black/60 px-3 py-1 text-xs font-medium text-white/80 backdrop-blur-sm">
                    {duration}
                </div>
            </div>
            <div className="p-4">
                <p className="line-clamp-2 text-sm leading-relaxed text-on-surface-variant">
                    {quote}
                </p>
            </div>
        </div>
    )
}