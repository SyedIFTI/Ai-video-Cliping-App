import { useMutation } from '@tanstack/react-query'
import { createFileRoute, useNavigate, useRouter } from '@tanstack/react-router'
import { useState, type ChangeEvent,useRef, type FormEvent } from 'react'
import type{ UserRegister } from '../types/UserAuthType'
import { Link } from '@tanstack/react-router'
import type{ FormError } from '../types/formType'
import * as z from 'zod'
import {authstore} from '../utils/zustand_store'
import Footer from '../components/authpage/signup/footer'
const UserLoginValidation = z.object({
  email:z.email(),
  password:z.string().min(8,{error:"Password must be atleat 8 character"})
})
export const Route = createFileRoute('/login')({
  component: LoginPage,
})


import { useEffect} from 'react'
import Header from '../components/authpage/signup/Header'
function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const bloomRef = useRef<HTMLDivElement>(null);
  const bloomBgRefs = useRef<(HTMLDivElement | null)[]>([]);

  // Mouse-follow highlight effect
  useEffect(() => {
    const bloom = bloomRef.current;
    if (!bloom) return;

    const handleMouseMove = (e: MouseEvent) => {
      const rect = bloom.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      if (x > 0 && x < rect.width && y > 0 && y < rect.height) {
        bloom.style.background = `radial-gradient(circle at ${x}px ${y}px, rgba(255, 107, 0, 0.08) 0%, rgba(255, 255, 255, 0.03) 70%)`;
      } else {
        bloom.style.background = 'rgba(255, 255, 255, 0.03)';
      }

    };

    document.addEventListener('mousemove', handleMouseMove);
    return () => document.removeEventListener('mousemove', handleMouseMove);
  }, []);

  // Floating background animation
  useEffect(() => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const animations = bloomBgRefs.current.map((el, i) => {
      if (!el) return null;
      return el.animate(
        [
          { transform: 'translate(0, 0) scale(1)' },
          {
            transform: `translate(${i === 0 ? '8%' : '-8%'}, ${i === 0 ? '6%' : '-6%'}) scale(1.08)`,
          },
          { transform: 'translate(0, 0) scale(1)' },
        ],
        {
          duration: 18000,
          iterations: Infinity,
          easing: 'ease-in-out',
        }
      );
    });

    return () => animations.forEach((anim) => anim?.cancel());
  }, []);
    const [formData, setformData] = useState<UserRegister>({
    email:"",
    password:""
  })
  const router  = useRouter()
  const SetSession  = authstore((state)=>state.setSession)
  const [error, setError] = useState<FormError>({
    EmailError:null,
    PasswordError:null
  })
  const handleChange = (e:ChangeEvent<HTMLInputElement>)=>{
    setformData(prev=>({
      ...prev,[e.target.name]:e.target.value
    }))
  }
  const submitUserCreditentials = async (formData:any)=>{
    const result  = await UserLoginValidation.safeParseAsync(formData)
    if(!result.success){
      const error  = z.treeifyError(result.error)
      throw error
    }
    const response  =  await fetch(`${import.meta.env.VITE_API_BASE_URL}/auth/login`,{
      method:'POST',
      headers:{
        'Content-Type':'application/json'
      },
      credentials:'include',
      body:JSON.stringify(formData)
    })
    if(!response.ok){
    const errordata = await response.json()
    throw errordata.detail
  }
  const data  = await response.json()
  return data
  }
const mutation =  useMutation({
  mutationKey:['user-login'],
  mutationFn:submitUserCreditentials,
    onError:(error:any)=>{
   if(error?.properties){
    console.log(error)
    setError({
      EmailError:error?.properties?.email?.errors?.[0],
      PasswordError:error?.properties?.password?.errors?.[0]
    })
   }
   else{
    setError({
      EmailError:null,
      PasswordError:null
    })
    alert(error)
   }
  },
  onSuccess:(data)=>{
    alert("user login!")
    console.log(data)
    SetSession(data.access_token)
    router.navigate({ to: '/dashboard' });
  },

})
 const handelSubmit   = (e:FormEvent<HTMLFormElement>)=>{
    e.preventDefault()
    console.log(formData)
   mutation.mutate(formData)
  }
  return (
    <div className="min-h-screen overflow-x-hidden bg-surface font-body-md text-on-surface selection:bg-primary-container selection:text-on-primary-container">
      {/* Background atmospheric blooms */}
      <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <div
          ref={(el) => (bloomBgRefs.current[0] = el)}
          className="bloom-bg absolute -left-[10%] -top-[10%] h-[60vw] w-[60vw] max-h-[500px] max-w-[500px] opacity-50"
        />
        <div
          ref={(el) => (bloomBgRefs.current[1] = el)}
          className="bloom-bg absolute -bottom-[10%] -right-[10%] h-[70vw] w-[70vw] max-h-[600px] max-w-[600px] opacity-30"
        />
      </div>

      <Header />

      <div className="relative z-10 flex min-h-screen flex-col">
        <main className="flex flex-grow items-center justify-center px-4 pb-12 sm:px-grid-margin sm:pb-20">
          <div className="relative w-full max-w-[460px]">
            {/* Glow behind card */}
            <div className="pointer-events-none absolute -inset-4 rounded-full bg-primary-container/10 blur-[60px] sm:blur-[80px]" />

            {/* Main Login Card */}
            <div
              ref={bloomRef}
              className="glass-panel orange-bloom relative flex flex-col gap-6 overflow-hidden rounded-2xl p-6 sm:gap-8 sm:p-8 md:p-12"
            >
              <div className="space-y-2 text-center">
                <h1 className="font-h2 text-[28px] tracking-tight sm:text-[32px] md:text-[36px]">
                  Welcome Back
                </h1>
                <p className="font-body-md text-on-secondary-container opacity-70">
                  Access your cinematic AI suite.
                </p>
              </div>

             <form onSubmit={handelSubmit} className="space-y-6 sm:space-y-6">
  {/* Email Field */}
  <div className="space-y-2">
    <label className="font-label-sm text-[11px] uppercase tracking-widest text-on-secondary-container">
      Email Address
    </label>
    <div className="group relative">
      <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-on-secondary-container transition-colors group-focus-within:text-primary-container">
        alternate_email
      </span>
      <input
        type="email"
        name="email"
        placeholder="name@example.com"
        onChange={handleChange}
        className="w-full rounded-lg border border-white/10 bg-surface-container-lowest py-4 pl-12 pr-4 outline-none transition-all placeholder:text-on-secondary-container/30 focus:border-primary-container focus:ring-1 focus:ring-primary-container"
      />
    </div>
    {error?.EmailError && <p className="text-red-500 text-sm mt-1">{error.EmailError}</p>}
  </div>

  {/* Password Field with Visibility Toggle */}
  <div className="space-y-2">
    <div className="flex items-center justify-between">
      <label className="font-label-sm text-[11px] uppercase tracking-widest text-on-secondary-container">
        Password
      </label>
      <a
        href="#"
        className="text-[12px] font-medium text-primary-container hover:underline transition-all"
      >
        Forgot password?
      </a>
    </div>
    <div className="group relative">
      <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-on-secondary-container transition-colors group-focus-within:text-primary-container">
        lock
      </span>
      <input
        type={showPassword ? 'text' : 'password'}
        name="password"
        placeholder="••••••••"
        onChange={handleChange}
        className="w-full rounded-lg border border-white/10 bg-surface-container-lowest py-4 pl-12 pr-12 outline-none transition-all placeholder:text-on-secondary-container/30 focus:border-primary-container focus:ring-1 focus:ring-primary-container"
      />
      <button
        type="button"
        onClick={() => setShowPassword((prev) => !prev)}
        className="absolute right-4 top-1/2 -translate-y-1/2 text-on-secondary-container hover:text-primary-container transition-colors"
      >
        <span className="material-symbols-outlined text-[22px]">
          {showPassword ? 'visibility_off' : 'visibility'}
        </span>
      </button>
    </div>
    {error?.PasswordError && <p className="text-red-500 text-sm mt-1">{error.PasswordError}</p>}
  </div>

  {/* Sign In Button */}
  <button
    type="submit"
    className="neon-glow group flex w-full items-center justify-center gap-2 rounded-lg bg-primary-container py-4 font-h3 text-base text-orange-50 transition-all active:scale-95 sm:text-[18px]"
  >
    Sign In
    <span className="material-symbols-outlined transition-transform group-hover:translate-x-1">
      arrow_forward
    </span>
  </button>
</form>

              {/* Divider */}
              <div className="flex items-center gap-4">
                <div className="h-px flex-grow bg-white/10" />
                <span className="font-label-sm text-[11px] uppercase text-on-secondary-container opacity-50 sm:text-[12px]">
                  or continue with
                </span>
                <div className="h-px flex-grow bg-white/10" />
              </div>

              {/* Google Sign In */}
              <button className="glass-panel group flex w-full items-center justify-center gap-3 rounded-lg py-4 transition-all hover:bg-white/10 active:scale-95">
                <svg className="h-5 w-5 transition-transform group-hover:scale-110" viewBox="0 0 24 24">
                  <path d="M12 5.04c1.94 0 3.68.67 5.05 1.97l3.77-3.77C18.52 1.15 15.48 0 12 0 7.31 0 3.25 2.69 1.25 6.63l4.38 3.39c1.02-3.07 3.91-5.38 6.37-5.38z" fill="#EA4335" />
                  <path d="M23.49 12.27c0-.85-.07-1.68-.21-2.47H12v4.69h6.44c-.28 1.48-1.11 2.74-2.37 3.58l3.7 2.87c2.16-1.99 3.42-4.92 3.42-8.67z" fill="#4285F4" />
                  <path d="M5.63 14.59l-4.38-3.39c-.58 1.46-.91 3.06-.91 4.74s.33 3.28.91 4.74l4.38-3.39c-.21-.6-.33-1.24-.33-1.35 0-.11.12-.75.33-1.35z" fill="#FBBC05" />
                  <path d="M12 24c3.24 0 5.95-1.07 7.93-2.91l-3.7-2.87c-1.11.75-2.54 1.21-4.23 1.21-3.23 0-5.97-2.18-6.95-5.11l-4.38 3.39C3.25 21.31 7.31 24 12 24z" fill="#34A853" />
                </svg>
                <span className="font-medium">Sign in with Google</span>
              </button>

              {/* Sign Up Link */}
              <div className="pt-2 text-center">
                <p className="font-body-md text-on-secondary-container">
                  Don&apos;t have an account?{' '}
                  <Link to="/signup" className="font-semibold text-primary-container hover:underline">
                    Sign Up
                  </Link>
                </p>
              </div>
            </div>
          </div>
        </main>

        <Footer />
      </div>
    </div>
  );
}





// function RouteComponent() {










  
//   return<>
// <form onSubmit={handelSubmit} className="w-full max-w-md mx-auto">
//   <div className="bg-zinc-950 border border-purple-900/50 rounded-3xl p-8 shadow-2xl">
//     {/* Header */}
//     <div className="text-center mb-8">
//       <h2 className="text-3xl font-bold text-white mb-2">Welcome Back</h2>
//       <p className="text-zinc-400">Sign in to continue to your dashboard</p>
//     </div>

//     <div className="space-y-6">
//       {/* Email Field */}
//       <div>
//         <label className="block text-sm font-medium text-zinc-300 mb-2">
//           Email Address
//         </label>
//         {error?.EmailError&& <p className='text-red-500'>{error?.EmailError}</p>}
//         <input
//           type="text"
//           name="email"
//           placeholder="Enter your email"
//           onChange={handleChange}
//           className="w-full bg-zinc-900 border border-zinc-700 focus:border-purple-500 
//                      focus:ring-2 focus:ring-purple-500/30 rounded-2xl px-5 py-4 
//                      text-white placeholder-zinc-500 outline-none transition-all duration-200"
//         />
//       </div>

//       {/* Password Field */}
//       <div>
//         <label className="block text-sm font-medium text-zinc-300 mb-2">
//           Password
//         </label>
//         {error?.PasswordError&& <p className='text-red-500'>{error?.PasswordError}</p>}
//         <input
//           type="password"
//           name="password"
//           placeholder="Enter your password"
//           onChange={handleChange}
//           className="w-full bg-zinc-900 border border-zinc-700 focus:border-purple-500 
//                      focus:ring-2 focus:ring-purple-500/30 rounded-2xl px-5 py-4 
//                      text-white placeholder-zinc-500 outline-none transition-all duration-200"
//         />
//       </div>

//       {/* Forgot Password Link */}
//       <div className="text-right">
//         <a href="#" className="text-purple-400 hover:text-purple-300 text-sm transition">
//           Forgot Password?
//         </a>
//       </div>

//       {/* Submit Button */}
//       <button
//         type="submit"
//         className="w-full bg-gradient-to-r from-purple-600 to-violet-600 
//                    hover:from-purple-700 hover:to-violet-700 
//                    text-white font-semibold py-4 rounded-2xl 
//                    transition-all duration-200 transform hover:scale-[1.02] 
//                    active:scale-95 shadow-lg shadow-purple-500/30"
//       >
//         Sign In
//       </button>

//       {/* Footer */}
//       <p className="text-center text-zinc-500 text-sm mt-4">
//         Don't have an account?{" "}
//         <Link
//         to='/signup'
//         className="text-purple-400 hover:text-purple-300 cursor-pointer">
//           Sign up
//         </Link>
//       </p>
//     </div>
//   </div>
// </form>
//   </>
// }
