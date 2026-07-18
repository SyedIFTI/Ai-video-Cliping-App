import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { createRouter, RouterProvider } from '@tanstack/react-router'
import { routeTree } from './routeTree.gen.ts'
import { QueryClient, QueryClientProvider} from '@tanstack/react-query'
import { authstore } from './utils/zustand_store.ts'
const router = createRouter(
  {
     routeTree,
     context:{
      auth:authstore
     }
     }
)
const clientQuery = new QueryClient()
declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router
  }
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <QueryClientProvider client={clientQuery}>
    <RouterProvider router={router}/>
    </QueryClientProvider>
      </StrictMode>,
)
