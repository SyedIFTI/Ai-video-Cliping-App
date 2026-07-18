import { createFileRoute } from '@tanstack/react-router'
import DashboardHome from '../../../Pages/DashboardHome'

export const Route = createFileRoute('/_protected/dashboard/')({
  component: DashboardHome,
})
