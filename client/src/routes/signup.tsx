import { createFileRoute, Link } from '@tanstack/react-router'
import { Banana } from 'lucide-react'
import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import type { UserRegister } from '../types/UserAuthType'
import { useMutation } from '@tanstack/react-query'
import { useNavigate } from '@tanstack/react-router'
import * as z from 'zod'
import type { FormError } from '../types/formType'
import { BenefitRow, Field } from '../components/authpage/signup/BenefitRowandField'
import Footer from '../components/authpage/signup/footer'
import Header from '../components/authpage/signup/Header'
const UserRegister = z.object({
  email:z.email(),
  password:z.string().min(8,{error:"The password must be atleast 8 characters"})
})

export const Route = createFileRoute('/signup')({
  component: SignUpPage,
})






function SignUpPage() {
  const [showPassword, setShowPassword] = useState(false);
  const bloomRef = useRef<HTMLDivElement>(null);
  
 const navigate  = useNavigate()

  // Mouse-follow bloom effect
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
   const [error, seterror] = useState<FormError|undefined>({
  EmailError:null,
  PasswordError:null
 })
  const [formData, setformData] = useState<UserRegister>({
    email:"",
    password:""
  })
  const handleChange   = (e:ChangeEvent<HTMLInputElement>)=>{
    setformData(prev=>({
      ...prev,[e.target.name]:e.target.value
    }))
  }
const submitUserInfo = async (formData:any)=>{
  const result = await  UserRegister.safeParseAsync(formData)
  // console.log(result)
  if(!result.success) {
    const error  =  z.treeifyError(result.error)
    throw error
  }
  else{
 const response =  await fetch(`${import.meta.env.VITE_API_BASE_URL}/auth/register`,{
    method:'POST',
    headers:{
      'Content-Type': 'application/json',
    },
    body:JSON.stringify(result.data)
 
  })
  if(!response.ok){
    const errorData  = await response.json()
    console.log(errorData)
    throw new Error(errorData.detail)
  }

  return response.json()
  }
 
  }

  const mutation =  useMutation({
    mutationKey:['user-signup'],
    mutationFn:submitUserInfo,
    onError:(error:any)=>{
      if(error?.properties){
      seterror({
        EmailError : error?.properties?.email?.errors?.[0]??null,
        PasswordError:error?.properties?.password?.errors?.[0] ?? null
      })
      }
      else{
        seterror({EmailError:null,PasswordError:null})
        console.log(error)
        alert(error?.message)
      }
    },
    onSuccess:()=>{
      alert("user registered")
      navigate({
        to:'/login'
      })
      
    }
  })
  const handelSubmit   = (e:FormEvent<HTMLFormElement>)=>{
    e.preventDefault()
    console.log(formData)
   mutation.mutate(formData)
  }

  return (
    <div className="relative min-h-screen w-full overflow-x-hidden bg-background text-on-surface selection:bg-primary-container selection:text-white">
      {/* Atmospheric glows */}
      <div className="pointer-events-none absolute -left-[10%] -top-[10%] z-0 h-[60vw] w-[60vw] max-h-[500px] max-w-[500px] rounded-full opacity-80 blur-[80px] sm:blur-[120px]"
        style={{ background: 'radial-gradient(circle, rgba(255,107,0,0.35) 0%, rgba(255,107,0,0) 70%)' }}
      />
      <div className="pointer-events-none absolute -bottom-[10%] -right-[10%] z-0 h-[60vw] w-[60vw] max-h-[500px] max-w-[500px] rounded-full opacity-80 blur-[80px] sm:blur-[120px]"
        style={{ background: 'radial-gradient(circle, rgba(255,107,0,0.35) 0%, rgba(255,107,0,0) 70%)' }}
      />

      <Header />

      {/* Main Content */}
      <main className="relative z-10 flex min-h-[calc(100vh-80px)] flex-col items-center justify-center px-4 pb-12 pt-20 sm:px-grid-margin">
        <div className="grid w-full max-w-[1100px] grid-cols-1 items-start gap-10 lg:grid-cols-2 lg:gap-12">
          
          {/* Left Side - Benefits (Now properly top-aligned) */}
          <div className="hidden lg:flex lg:flex-col lg:pt-8">
            <div className="space-y-4">
              <div className="inline-flex items-center space-x-2 rounded-full border border-primary-container/30 bg-primary-container/20 px-3 py-1">
                <span className="h-2 w-2 animate-pulse rounded-full bg-primary-container" />
                <span className="text-xs font-bold uppercase tracking-widest text-primary-fixed">
                  Pro AI Engine
                </span>
              </div>
              <h1 className="font-h1 text-[40px] leading-[1.1] text-on-surface xl:text-h1">
                Experience the future of{' '}
                <span className="text-primary-container">content creation.</span>
              </h1>
              <p className="max-w-md text-body-lg text-secondary">
                The most sophisticated toolkit for digital creators, designed for speed and cinematic precision.
              </p>
            </div>

            <div className="mt-10 space-y-7">
              <BenefitRow icon="groups" title="Join 10k+ creators" description="A global community of cinematic power users." />
              <BenefitRow icon="bolt" title="Fast AI processing" description="Render viral-ready content in seconds, not hours." />
              <BenefitRow icon="trending_up" title="Free viral scores" description="Predict engagement using our proprietary neural models." />
            </div>
          </div>

          {/* Right Side - Sign Up Form */}
          <div className="mx-auto w-full max-w-md">
            <div className="relative">
              <div className="pointer-events-none absolute -inset-4 rounded-full bg-primary-container/10 blur-[60px] sm:blur-[80px]" />

              <div
                ref={bloomRef}
                className="glass-card relative overflow-hidden rounded-[1.5rem] p-6 sm:rounded-[2rem] sm:p-8 md:p-10"
                style={{ background: 'rgba(255, 255, 255, 0.03)' }}
              >
                <div className="mb-8 text-center">
                  <h2 className="mb-2 font-h3 text-2xl text-on-surface sm:text-h3">
                    Create Account
                  </h2>
                  <p className="text-on-secondary-container">
                    Start your cinematic journey today.
                  </p>
                </div>

               <form onSubmit={handelSubmit} className="space-y-5">
  {/* Full Name */}
  <Field 
    id="name" 
    label="FULL NAME" 
    type="text" 
    placeholder="Alex Forge" 
    icon="person"
    name="name"
    onChange={handleChange}
  />

  {/* Email Field */}
  <div className="space-y-2">
    <label htmlFor="email" className="font-label-sm text-[11px] uppercase tracking-widest text-on-secondary-container">
      EMAIL
    </label>
    <div className="group relative">
      <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-on-secondary-container transition-colors group-focus-within:text-primary-container">
        alternate_email
      </span>
      <input
        id="email"
        name="email"
        type="email"
        placeholder="alex@forge.ai"
        onChange={handleChange}
        className="w-full rounded-xl border border-white/10 bg-surface-container-lowest py-4 pl-12 pr-4 outline-none transition-all placeholder:text-on-secondary-container/30 focus:border-primary-container focus:ring-1 focus:ring-primary-container"
      />
    </div>
    {error?.EmailError && <p className="text-red-500 text-sm mt-1">{error.EmailError}</p>}
  </div>

  {/* Password Field */}
  <div className="space-y-2">
    <label htmlFor="password" className="font-label-sm text-[11px] uppercase tracking-widest text-on-secondary-container">
      PASSWORD
    </label>
    <div className="group relative">
      <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-on-secondary-container transition-colors group-focus-within:text-primary-container">
        lock
      </span>
      <input
        id="password"
        name="password"
        type={showPassword ? 'text' : 'password'}
        placeholder="••••••••"
        onChange={handleChange}
        className="w-full rounded-xl border border-white/10 bg-surface-container-lowest py-4 pl-12 pr-12 outline-none transition-all placeholder:text-on-secondary-container/30 focus:border-primary-container focus:ring-1 focus:ring-primary-container"
      />
      <button
        type="button"
        onClick={() => setShowPassword(!showPassword)}
        className="absolute right-4 top-1/2 -translate-y-1/2 text-on-secondary-container hover:text-primary-container transition-colors"
      >
        <span className="material-symbols-outlined text-[22px]">
          {showPassword ? 'visibility_off' : 'visibility'}
        </span>
      </button>
    </div>
    {error?.PasswordError && <p className="text-red-500 text-sm mt-1">{error.PasswordError}</p>}
  </div>

  {/* Submit Button */}
  <div className="pt-2">
    <button
      type="submit"
      className="bloom-btn flex w-full items-center justify-center gap-2 rounded-xl bg-primary-container py-4 font-bold text-white transition-all duration-300 active:scale-95"
    >
      Create Account
      <span className="material-symbols-outlined text-xl">arrow_forward</span>
    </button>
  </div>
</form>

                {/* Google & Links */}
                <div className="my-8 flex items-center space-x-4">
                  <div className="h-px flex-grow bg-white/10" />
                  <span className="text-xs font-bold uppercase tracking-widest text-on-secondary-container">OR</span>
                  <div className="h-px flex-grow bg-white/10" />
                </div>

                <button className="flex w-full items-center justify-center gap-3 rounded-xl border border-white/10 bg-white/5 py-3.5 font-medium text-on-surface hover:bg-white/10 transition-all">
                  {/* Google SVG */}
                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.51h5.92c-.25 1.22-1 2.3-2.14 3.01v2.68h3.46c2.02-1.86 3.18-4.6 3.18-7.95z" fill="#4285F4"/>
                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.46-2.68c-.98.66-2.23 1.06-3.82 1.06-2.93 0-5.42-1.97-6.3-4.62H2.18v2.9C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                    <path d="M5.7 14.1c-.22-.66-.35-1.36-.35-2.1s.13-1.44.35-2.1V7H2.18C1.43 8.7 1 10.8 1 13s.43 4.3 1.18 5.9l3.52-2.8z" fill="#FBBC05"/>
                    <path d="M12 4.84c1.64 0 3.12.56 4.3 1.67l3.22-3.22C17.46 1.99 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7L5.7 9.9c.88-2.65 3.37-4.62 6.3-4.62z" fill="#EA4335"/>
                  </svg>
                  <span>Sign up with Google</span>
                </button>

                <div className="mt-8 text-center">
                  <p className="text-sm text-on-secondary-container">
                    Already have an account?{' '}
                    <Link to="/login" className="font-bold text-primary-container hover:underline">
                      Sign In
                    </Link>
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer - More compact on desktop */}
      <Footer />
    </div>
  );
}







// function RouteComponent() {
//   // input field Banaa
//   // email and password
//   // use mutaion laga usmay function pass kar jo data ko ly kar jay ga api endpoint par
//   // Mutation.mutate laga 


//   return <>


  
//  <form  className="w-full max-w-md mx-auto">
//   <div className="bg-zinc-950 border border-purple-900/50 rounded-3xl p-8 shadow-2xl">
//     {/* Header */}
//     <div className="text-center mb-8">
//       <h2 className="text-3xl font-bold text-white mb-2">Create Account</h2>
//       <p className="text-zinc-400">Join us and start creating amazing clips</p>
//     </div>

//     <div className="space-y-6">
//       {/* Email Field */}
//       <div>
//         <label className="block text-sm font-medium text-zinc-300 mb-2">
//           Email Address
//         </label>
//                <input
//           type="text"
//           name="email"
//           placeholder="Enter your email"
//                    className="w-full bg-zinc-900 border border-zinc-700 focus:border-purple-500 
//                      focus:ring-2 focus:ring-purple-500/30 rounded-2xl px-5 py-4 
//                      text-white placeholder-zinc-500 outline-none transition-all duration-200"
//         />
//       </div>

//       {/* Password Field */}
//       <div>
//         <label className="block text-sm font-medium text-zinc-300 mb-2">
//           Password
//         </label>
//          {error?.PasswordError&& <p className='text-red-500'>{error?.PasswordError}</p>}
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

//       {/* Submit Button */}
//       <button
//         type="submit"
//         className="w-full bg-gradient-to-r from-purple-600 to-violet-600 
//                    hover:from-purple-700 hover:to-violet-700 
//                    text-white font-semibold py-4 rounded-2xl 
//                    transition-all duration-200 transform hover:scale-[1.02] 
//                    active:scale-95 shadow-lg shadow-purple-500/30"
//       >
//         Create Account
//       </button>

//       {/* Optional Footer */}
//       <p className="text-center text-zinc-500 text-sm mt-4">
//         Already have an account?{" "}
//         <Link 
//         to='/login'
//         className="text-purple-400 hover:text-purple-300 cursor-pointer">
//           Sign in
//         </Link >
//       </p>
//     </div>
//   </div>
// </form>

  
//   </>
// }
