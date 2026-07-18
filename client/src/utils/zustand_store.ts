import { create } from "zustand"
// import type { UserRegister } from "../types/UserAuthType"
export interface UserProfile{
    userId:string,
    email:string
}
interface UserAuth {
    isAuthenticated : boolean,
    user: UserProfile| null,
    access_token:string | null,
    setSession:(token:string)=> void,
    setUserProfile:(profile:UserProfile)=>void,
    clearSession:()=>void
}
export const authstore  =  create<UserAuth>((set)=>({
 isAuthenticated:false,
 user:null,
 access_token:null,
 setSession: (token) => set({ isAuthenticated: true,access_token:token}),
 clearSession: () => set({ isAuthenticated: false, user: null, access_token: null }),
 setUserProfile:(profile:UserProfile)=>set({isAuthenticated:true,user:profile})
}))