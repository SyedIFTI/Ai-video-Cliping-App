import { Send } from 'lucide-react'
import { FOOTER_PRODUCT_LINKS, FOOTER_RESOURCE_LINKS } from '../../data/landingContent'

export function LandingFooter() {
  return (
    <footer className="w-full border-t border-white/10 bg-surface py-16 md:py-section-gap">
      <div className="mx-auto mb-12 grid max-w-[1280px] grid-cols-2 gap-gutter px-grid-margin md:grid-cols-4">
        <div className="col-span-2 md:col-span-1">
          <div className="mb-6 font-display text-[32px] font-bold text-primary">Clip Forge</div>
          <p className="max-w-[200px] text-sm leading-relaxed font-semibold tracking-wide text-on-surface-variant uppercase">
            The next-gen AI video suite for professional creators and brands.
          </p>
        </div>

        <div>
          <h6 className="mb-6 font-bold">Product</h6>
          <ul className="space-y-4 text-sm font-semibold tracking-wide text-on-surface-variant uppercase">
            {FOOTER_PRODUCT_LINKS.map((link) => (
              <li key={link.label}>
                <a href={link.href} className="transition-colors hover:text-primary">
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h6 className="mb-6 font-bold">Resources</h6>
          <ul className="space-y-4 text-sm font-semibold tracking-wide text-on-surface-variant uppercase">
            {FOOTER_RESOURCE_LINKS.map((link) => (
              <li key={link.label}>
                <a href={link.href} className="transition-colors hover:text-primary">
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="col-span-2 md:col-span-1">
          <h6 className="mb-6 font-bold">Newsletter</h6>
          <div className="flex gap-2">
            <input
              type="email"
              placeholder="Email"
              className="w-full rounded-lg border border-white/10 bg-surface-container-low px-4 py-2 text-sm focus:ring-1 focus:ring-primary focus:outline-none"
            />
            <button
              type="button"
              className="rounded-lg bg-primary-container px-4 py-2 text-on-primary-container transition-all hover:brightness-110"
              aria-label="Subscribe"
            >
              <Send className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>

      <div className="border-t border-white/5 py-8 text-center text-sm font-semibold tracking-wide text-on-surface-variant/40 uppercase">
        © 2024 Clip Forge AI. Powered by Gemini.
      </div>
    </footer>
  )
}
