import * as React from 'react'
import { Outlet, createRootRouteWithContext } from '@tanstack/react-router'
// import { useQuery } from '@tanstack/react-query'
import type { authstore } from '../utils/zustand_store'

interface MyRouteContext {
  auth :  typeof authstore
}
export const Route = createRootRouteWithContext<MyRouteContext>()({
  component: RootComponent,
})

function RootComponent() {
  // const {data} = useQuery({
  //   queryKey:['healthcheck'],
  //   queryFn:async()=>{
  //     const response  =  await fetch('http://127.0.0.1:4000/health')
  //     return response.json()
  //   }
  // })
  // console.log(data)
  return (
    <React.Fragment>
      <>
      </>
      <Outlet />
    </React.Fragment>
  )
}
