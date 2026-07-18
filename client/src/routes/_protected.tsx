import { createFileRoute, Outlet, redirect } from '@tanstack/react-router'
import type { UserProfile } from '../utils/zustand_store'

export const Route = createFileRoute('/_protected')({
  beforeLoad: async ({ context }) => {
    const { clearSession, setUserProfile } = context.auth.getState()

    try {
      const response = await fetch(`${import.meta.env.VITE_API_BASE_URL}/users/get_current_user`, {
        credentials: 'include',
      })

      if (!response.ok) {
        throw new Error('Session is invalid')
      }

      const userProfileData: UserProfile = await response.json()
      setUserProfile(userProfileData)
    } catch {
      clearSession()
      throw redirect({ to: '/login' })
    }
  },
  component: Outlet,
})
