import { createFileRoute } from '@tanstack/react-router'
import { useState, type ChangeEvent } from 'react'
import {z} from 'zod'
import type { formData } from '../../../types/formType'
import { useNavigate } from '@tanstack/react-router'
import { useMutation } from '@tanstack/react-query'

const frameSizes = ['9:16', '1:1', '16:9', '4:5']

const searchScehma  = z.object({
    url : z.string()
})
export const Route = createFileRoute('/_protected/workplace/')({
  validateSearch:searchScehma,
  component: RouteComponent,
})

function RouteComponent() {

  const {url} =  Route.useSearch()
  const navigate  = useNavigate()
  const [form, setform] = useState<formData>({
    title:'',
    url:url,
    durationStart:0,
    durationEnd:3,
    frameSize:'9:16'
  })

  const handleChange  = (e:ChangeEvent<HTMLInputElement | HTMLSelectElement>)=>{
   const {name,value} =  e.target
    setform((prev)=>({
      ...prev,[name]:name.includes('duration')?Number(value):value
    }))
  }
  const handleDurationStart = (e:ChangeEvent<HTMLInputElement>)=>{
    const nextStart = Math.min(Number(e.target.value), form.durationEnd - 1)
    setform((prev)=>({
      ...prev,
      durationStart:nextStart
    }))
  }
  const handleDurationEnd = (e:ChangeEvent<HTMLInputElement>)=>{
    const nextEnd = Math.max(Number(e.target.value), form.durationStart + 1)
    setform((prev)=>({
      ...prev,
      durationEnd:nextEnd
    }))
  }
  const submitVideoDetails = async(formData:any)=>{
    const  response  = await fetch(`${import.meta.env.VITE_API_BASE_URL}/videos/spilit-video`,{
      method:"POST",
      headers: {
        'Content-Type': 'application/json',     // ← This is critical
      },
      credentials:'include',
      body:JSON.stringify(formData)
    })
    if( !response.ok){
     const errorDetails  = await response.json()
     console.log(errorDetails)
     throw new Error(errorDetails)
    }

  return response.json()
  }
const mutation = useMutation({
  mutationFn: submitVideoDetails,
  onError:(error)=>{
  console.log(error)
  },
  onSuccess:(data)=>{
   alert(data.message)
   navigate({
    to:'/dashboard',
   })
  }
})
const handleSubmit = ()=>{
  mutation.mutate({
    video_title:form.title,
    video_url:form.url,
    durationStart:form.durationStart,
    durationEnd:form.durationEnd,
    frameSize:form.frameSize
  })
}
  return (
    <main className="opus-page">
      <nav className="opus-nav">
        <div className="opus-nav-inner">
          <div className="opus-brand">
            <div className="opus-logo">C</div>
            <span>ClipForge</span>
          </div>
          <div className="opus-plan">
            <span className="opus-status-dot" />
            Workspace
          </div>
        </div>
      </nav>

      <section className="opus-shell">
        <div className="opus-workspace">
          <div className="opus-section-heading">
            <h1>Prepare your clip</h1>
            <p>Keep the same source link and choose the clip duration.</p>
          </div>

          <div className="opus-form-panel">
            <label>
              <span>Project Name</span>
              <input
                type="text"
                value={form.title}
                name='title'
                onChange={handleChange}
              />
            </label>
            <label>
              <span>Source URL</span>
              <input
                type="text"
                value={url}
                name='url'
                onChange={handleChange}
              />
            </label>

            <div className="opus-range-field">
              <div className="opus-field-head">
                <span>Duration range</span>
                <strong>{form.durationStart}m to {form.durationEnd}m</strong>
              </div>
              <div className="opus-range-control">
                <input
                  type="range"
                  min="0"
                  max="60"
                  step="1"
                  name="durationStart"
                  value={form.durationStart}
                  onChange={handleDurationStart}
                  aria-label="Clip start minute"
                />
                <input
                  type="range"
                  min="0"
                  max="60"
                  step="1"
                  name="durationEnd"
                  value={form.durationEnd}
                  onChange={handleDurationEnd}
                  aria-label="Clip end minute"
                />
              </div>
              <div className="opus-range-labels">
                <span>0m</span>
                <span>60m</span>
              </div>
            </div>

            <label className="opus-select-field">
              <span>Frame size</span>
              <select
                name="frameSize"
                value={form.frameSize}
                onChange={handleChange}
              >
                {frameSizes.map((size)=>(
                  <option key={size} value={size}>{size}</option>
                ))}
              </select>
            </label>

            <button 
            onClick={handleSubmit}
            className="opus-submit-button" type="button">
              Create clip
            </button>
          </div>
        </div>
      </section>
    </main>
  )

  
  
}

