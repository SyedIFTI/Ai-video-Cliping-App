import { Link, useNavigate } from '@tanstack/react-router'
import { authstore } from '../utils/zustand_store'
import { 
  Home, 
  Video, 
  FolderOpen, 
  Settings, 
  HelpCircle, 
  LogOut 
} from "lucide-react"
type DashboardSidebarProps = {
  isCollapsed: boolean
  onToggle: () => void
}

const navItemClass =
  'flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-left text-sm font-medium text-zinc-300 transition hover:bg-zinc-800 hover:text-white'

const DashboardSidebar = ({ isCollapsed, onToggle }: DashboardSidebarProps) => {
  const navigate = useNavigate()
  const user = authstore((state) => state.user)

  const handleLogout = () => {
    fetch(`${import.meta.env.VITE_API_BASE_URL}/auth/logout`, {
      method: 'POST',
      credentials: 'include',
    })
      .then((response) => {
        if (!response.ok) {
          throw new Error('Logout failed')
        }
        navigate({ to: '/login' })
      })
      .catch((error) => {
        console.error('Error during logout:', error)
      })
  }

  const initials = user?.email
    ? user.email
        .split('@')[0]
        .split(/[._-]/)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase() ?? '')
        .join('')
    : 'U'

  return (
 <aside
      className={`flex h-full shrink-0 flex-col border-r border-zinc-800 bg-zinc-950 px-3 py-4 transition-all duration-300 ease-in-out ${
        isCollapsed ? "w-20" : "w-64"
      }`}
    >
      {/* Logo */}
      <div className={`mb-6 flex items-center ${isCollapsed ? "justify-center" : "justify-between"}`}>
        <Link
          to="/dashboard"
          className={`flex items-center ${isCollapsed ? "justify-center" : "gap-3"}`}
        >
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br from-orange-500 to-amber-500 text-xl font-bold text-zinc-950">
            C
          </div>
          {!isCollapsed && (
            <div>
              <p className="text-lg font-semibold leading-tight text-white">ClipForge</p>
              <p className="text-xs text-zinc-400">AI clips studio</p>
            </div>
          )}
        </Link>

        <button
          onClick={onToggle}
          className="rounded-full border border-zinc-800 bg-zinc-900 p-2 text-zinc-400 hover:bg-zinc-800 hover:text-white transition"
          aria-label={isCollapsed ? "Expand sidebar" : "Collapse sidebar"}
        >
          {isCollapsed ? "→" : "←"}
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 space-y-1">
        <Link
          to="/dashboard"
          activeProps={{ className: "bg-zinc-800 text-orange-400" }}
          className={`${navItemClass} ${isCollapsed ? "justify-center px-2" : ""}`}
        >
          <Home size={20} />
          {!isCollapsed && <span>Home</span>}
        </Link>

        <Link
          to="/dashboard/gen_video"
          activeProps={{ className: "bg-zinc-800 text-orange-400" }}
          className={`${navItemClass} ${isCollapsed ? "justify-center px-2" : ""}`}
        >
          <Video size={20} />
          {!isCollapsed && <span>Videos</span>}
        </Link>

        <Link
          // to="/dashboard/projects"
          activeProps={{ className: "bg-zinc-800 text-orange-400" }}
          className={`${navItemClass} ${isCollapsed ? "justify-center px-2" : ""}`}
        >
          <FolderOpen size={20} />
          {!isCollapsed && <span>Projects</span>}
        </Link>

        <div className="my-4 border-t border-zinc-800" />

        <Link
          // to="/dashboard/settings"
          activeProps={{ className: "bg-zinc-800 text-orange-400" }}
          className={`${navItemClass} ${isCollapsed ? "justify-center px-2" : ""}`}
        >
          <Settings size={20} />
          {!isCollapsed && <span>Settings</span>}
        </Link>

        <Link
          // to="/dashboard/help"
          activeProps={{ className: "bg-zinc-800 text-orange-400" }}
          className={`${navItemClass} ${isCollapsed ? "justify-center px-2" : ""}`}
        >
          <HelpCircle size={20} />
          {!isCollapsed && <span>Help</span>}
        </Link>
      </nav>

      {/* Processing Status
      <div className={`mt-4 rounded-xl border border-zinc-800 bg-zinc-900/70 p-4 ${isCollapsed ? "hidden" : ""}`}>
        <p className="text-xs text-zinc-500">Processing</p>
        <p className="mt-1 text-3xl font-semibold text-orange-400">3</p>
        <p className="text-xs text-zinc-500 mt-1">tasks in progress</p>
      </div> */}

      {/* User Info */}
      <div className={`mt-4 flex items-center gap-3 rounded-xl border border-zinc-800 bg-zinc-900/70 p-3 ${isCollapsed ? "justify-center" : ""}`}>
        <div className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-orange-400 to-amber-500 text-sm font-semibold text-zinc-950">
          {initials}
        </div>
        {!isCollapsed && (
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-white">
              {user?.email ?? "user@example.com"}
            </p>
            <p className="text-xs text-zinc-500">Signed in</p>
          </div>
        )}
      </div>

      {/* Logout */}
      <button
        onClick={handleLogout}
        className={`mt-6 flex items-center justify-center gap-2 rounded-xl bg-orange-500 py-3 text-sm font-semibold text-zinc-950 transition hover:bg-orange-400 ${isCollapsed ? "px-3" : "px-4"}`}
      >
        <LogOut size={18} />
        {!isCollapsed && <span>Log out</span>}
      </button>
    </aside>
  )
}

export default DashboardSidebar
