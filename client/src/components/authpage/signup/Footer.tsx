import React from 'react'

const Footer = () => {
  return (
      <footer className="w-full border-t border-white/5 py-8">
          <div className="mx-auto flex max-w-container-max flex-col items-center justify-between gap-4 px-4 text-[13px] text-on-secondary-container/60 sm:px-grid-margin md:flex-row">
            <div>© 2024 Clip Forge AI. Cinematic Precision.</div>
            <div className="flex flex-wrap justify-center gap-4 sm:gap-8">
              <a href="#" className="transition-colors hover:text-primary-container">
                Privacy Policy
              </a>
              <a href="#" className="transition-colors hover:text-primary-container">
                Terms of Service
              </a>
              <a href="#" className="transition-colors hover:text-primary-container">
                Contact Support
              </a>
            </div>
          </div>
        </footer>
  )
}

export default Footer