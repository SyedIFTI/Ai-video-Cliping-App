// ============================================================
// FILE: src/components/landing/TopNavBar.tsx
// ============================================================
import { Menu, X } from 'lucide-react'
import { useState } from 'react'
import { NAV_LINKS } from '../../data/landingContent'
import { Link } from '@tanstack/react-router'

export function TopNavBar() {
    const [mobileOpen, setMobileOpen] = useState(false)

    return (
        <nav className="fixed top-0 left-0 right-0 z-50 border-b border-white/5 bg-surface/80 backdrop-blur-xl">
            <div className="mx-auto flex max-w-[1280px] items-center justify-between px-4 py-3 md:px-6">
                {/* Brand */}
                <a href="#" className="font-display text-2xl font-bold text-primary">
                    Clip Forge
                </a>

                {/* Desktop nav */}
                <ul className="hidden items-center gap-8 md:flex">
                    {NAV_LINKS.map((link) => (
                        <li key={link.label}>
                            <a
                                href={link.href}
                                className="text-sm font-semibold tracking-wide text-on-surface-variant transition-colors hover:text-primary uppercase"
                            >
                                {link.label}
                            </a>
                        </li>
                    ))}
                    <Link to='/signup'>
                        <p
                            // href="#cta"
                            className="rounded-xl bg-primary-container px-6 py-2.5 text-sm font-bold text-on-primary-container transition-all hover:brightness-110 active:scale-95"
                        >
                            Try for Free
                        </p>
                    </Link >
                </ul>

                {/* Mobile toggle */}
                <button
                    type="button"
                    className="md:hidden"
                    onClick={() => setMobileOpen((v) => !v)}
                    aria-label="Toggle menu"
                >
                    {mobileOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
                </button>
            </div>

            {/* Mobile menu */}
            {mobileOpen && (
                <div className="border-t border-white/5 bg-surface/95 px-4 py-6 md:hidden">
                    <ul className="flex flex-col gap-4">
                        {NAV_LINKS.map((link) => (
                            <li key={link.label}>
                                <a
                                    href={link.href}
                                    className="block text-sm font-semibold tracking-wide text-on-surface-variant transition-colors hover:text-primary uppercase"
                                    onClick={() => setMobileOpen(false)}
                                >
                                    {link.label}
                                </a>
                            </li>
                        ))}
                        <Link 
                        to='/signup'
                        className="pt-2">
                        
                            <p
                                className="inline-block rounded-xl bg-primary-container px-6 py-2.5 text-sm font-bold text-on-primary-container transition-all hover:brightness-110"
                                // onClick={() => setMobileOpen(false)}
                            >
                                Try for Free
                            </p>
                        </Link>
                    </ul>
                </div>
            )}
        </nav>
    )
}