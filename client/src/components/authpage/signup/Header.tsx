import { Link } from '@tanstack/react-router'
import React from 'react'

const Header = () => {
  return (
     <header className="fixed top-0 z-50 w-full border-b border-white/10 bg-surface/80 backdrop-blur-xl">
           <div className="mx-auto flex max-w-container-max items-center justify-between px-4 py-4 sm:px-grid-margin">
             <Link 
             to='/'
             className="cursor-pointer font-display text-2xl font-bold text-primary sm:text-h3">
               Clip Forge
             </Link>
           </div>
         </header>
  )
}

export default Header