import { useQuery } from '@tanstack/react-query'
import { createFileRoute } from '@tanstack/react-router'
import Spinner from '../../../../components/spinner'
import { Link } from '@tanstack/react-router'
import { getYouTubeThumbnail } from '../../../../lib/thumbnail_extract'

export const Route = createFileRoute('/_protected/dashboard/gen_video/')({
  component: RouteComponent,
})

function RouteComponent() {
    const {data,error,isLoading} = useQuery({
  queryKey:['fetch-task'],
  queryFn:async()=>{
    const response  = await fetch(`${import.meta.env.VITE_API_BASE_URL}/videos/`,{
      credentials:'include'
    })
  
    if (!response.ok){
      const errorData  = await response.json()
      throw new Error(errorData.detail)
    }
    return response.json()
  },
  refetchInterval:(query)=>{
  const hasPending  = query?.state?.data?.some((task:any)=>task.status==='pending'||task.status==='processing')
  return hasPending? 3000:false
  },
  refetchIntervalInBackground:true,
  refetchOnWindowFocus: true
  
})
 if(error){
  console.log(error.message)
  alert(error.message)
 }
 console.log("videos data",data)

  return <div className="h-full overflow-y-auto bg-zinc-950 p-4 text-left text-white sm:p-5 lg:p-6">
    <div className="mx-auto w-full max-w-6xl">
      <div className="mb-4 flex items-center justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-orange-400">Videos</p>
                  </div>
      </div>
 <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
  {isLoading ? (
    <Spinner size="md" />
  ) : data && data.length > 0 ? (
    data.map((val: any) => {
      const isPending = val.video_status === "pending" || val.video_status === "processing";
      const isError = val.video_status === "error" || val.video_status === "failed";
      const isCompleted = val.video_status === "completed" || val.video_status === "success";
      const thumbnail = getYouTubeThumbnail(val.thumbnail)
      
      const CardContent = (
        <>
          {/* Thumbnail */}
          <div className="relative aspect-video bg-black overflow-hidden">
            <img
              src={thumbnail || "/placeholder-video.jpg"}
              alt="Video thumbnail"
              className={`w-full h-full object-cover transition-transform ${isCompleted ? 'group-hover:scale-105' : ''}`}
            />

            {/* Generating Status Overlay */}
            {isPending && (
              <div className="absolute inset-0 bg-black/70 flex items-center justify-center">
                <div className="flex flex-col items-center gap-3">
                  <Spinner size="lg" />
                  <p className="text-white text-sm font-medium">Generating...</p>
                </div>
              </div>
            )}

            {/* Failed Status Overlay */}
            {isError && (
              <div className="absolute inset-0 bg-red-950/70 flex items-center justify-center">
                <div className="text-center">
                  <p className="text-red-400 text-2xl mb-2">✕</p>
                  <p className="text-red-300 font-semibold text-sm">Failed</p>
                </div>
              </div>
            )}

            {/* Completed Badge */}
            {isCompleted && (
              <div className="absolute top-3 right-3 bg-emerald-600 text-white text-xs font-semibold px-3 py-1.5 rounded-full shadow-lg">
                ✓ Completed
              </div>
            )}
          </div>

          {/* Card Info */}
          <div className="p-4">
            <p className="font-medium text-white line-clamp-2 mb-3">
              {val.video_title || "Generated Video"}
            </p>
            
            <div className="flex items-center justify-between">
              <p className="text-zinc-400 text-xs">
                {val.created_at ? new Date(val.created_at).toLocaleDateString() : 'N/A'}
              </p>
              <span className={`text-xs font-semibold px-2.5 py-1 rounded-full ${
                isCompleted ? 'bg-emerald-500/20 text-emerald-300' :
                isError ? 'bg-red-500/20 text-red-300' :
                'bg-amber-500/20 text-amber-300'
              }`}>
                {isCompleted ? 'Ready' : isError ? 'Failed' : 'Processing'}
              </span>
            </div>
          </div>
        </>
      );

      return isCompleted ? (
        <Link
          to={'/dashboard/videoclips/$video_Id'}
          params={{video_Id:val?.id}}
          key={val?.id}
          className="group relative w-full overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900 shadow-lg transition-all duration-300 hover:border-orange-500/40 hover:shadow-2xl"
        >
          {CardContent}
        </Link>
      ) : (
        <div
          key={val?.id}
          className="relative w-full overflow-hidden rounded-xl border border-zinc-700 bg-zinc-900/60 shadow-lg opacity-75 cursor-not-allowed"
          title={isError ? 'Video generation failed' : 'Video is being generated'}
        >
          {CardContent}
        </div>
      );
    })
  ) : (
    <p className="text-zinc-400">No tasks created yet</p>
  )}
</div>
    </div>
  </div>
}
