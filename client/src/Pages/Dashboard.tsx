import { useState } from 'react'
import { Outlet } from '@tanstack/react-router'
import DashboardSidebar from '../components/DashboardSidebar'
import { authstore } from '../utils/zustand_store'

const Dashboard = () => {
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false)
  const user = authstore((state) => state.user)

  const initials = user?.email
    ? user.email
        .split('@')[0]
        .split(/[._-]/)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() ?? '')
        .join('')
    : 'U'

  return (
    <main className="flex h-screen w-full overflow-hidden bg-zinc-950 text-white">
      <DashboardSidebar
        isCollapsed={isSidebarCollapsed}
        onToggle={() => setIsSidebarCollapsed((prev) => !prev)}
      />
      <section className="flex min-w-0 flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-zinc-800 bg-zinc-950/90 px-4 py-3 sm:px-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-orange-400">
              Workspace
            </p>
            <h2 className="text-lg font-semibold text-white">Creative dashboard</h2>
          </div>

          <div className="flex items-center gap-3">
            <div className="rounded-full border border-orange-500/30 bg-orange-500/10 px-3 py-1 text-sm text-orange-300">
              Pro plan
            </div>
            <div className="flex items-center gap-3 rounded-full border border-zinc-800 bg-zinc-900/70 px-3 py-2">
              <div className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-orange-400 to-amber-500 text-sm font-semibold text-zinc-950">
                {initials}
              </div>
              <div className="hidden text-left sm:block">
                <p className="text-sm font-medium text-white">{user?.email ?? 'user@example.com'}</p>
                <p className="text-xs text-zinc-400">Signed in</p>
              </div>
            </div>
          </div>
        </header>

        <div className="min-h-0 flex-1 overflow-y-auto">
          <Outlet />
        </div>
      </section>
    </main>
  )
}

export default Dashboard
