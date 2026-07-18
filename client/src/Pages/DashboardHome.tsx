import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from '@tanstack/react-router'
import { useQuery } from '@tanstack/react-query'
import { 
  Clock, 
  Download, 
  CheckCircle2, 
  XCircle, 
  Mic, 
  Brain, 
  Scissors, 
  Film,
  Calendar,
  Loader2,
  AlertCircle,
  Sparkles
} from 'lucide-react';
import { getYouTubeThumbnail } from '../lib/thumbnail_extract';
import { validateUrlfunction } from '../lib/UrlValidation';

const DashboardHome = () => {
  const navigate = useNavigate()
  const previousStatus = useRef<string | undefined>();
  const [url, setUrl] = useState('')
 const checkTheUrl = async () => {
  try {
    // Await the validation; it throws if invalid
    await validateUrlfunction(url);
    // If it passes, navigate
    navigate({
      to: '/workplace',
      search: { url },
    });
  } catch (error) {
    alert('Url is not valid, must be from Youtube, Twitch, Kick');
    console.error(error);
  }
};
const {data,isLoading,error} = useQuery({
  queryKey:['get_recent_activites'],
  queryFn:async()=>{
    const response  = await fetch(`${import.meta.env.VITE_API_BASE_URL}/tasks/status`,{
      credentials:'include'
    })
    if(!response.ok){
      throw new Error("Unable to get the recent activites")
    }
    return response.json()
  },
   refetchInterval:(query:any)=>{
       const data =  query.state.data
      //  console.log(data)
       if(data?.length==0 || data?.[0]?.status ==='completed'|| data?.[0]?.status ==='failed'){
        // console.log("request not going")
          return false
       }
      //  console.log("Request is going"+data?.length)
       return 3000
    },
})
console.log(data)
useEffect(() => {
  const currentStatus = data?.[0]?.status;

  if (
    previousStatus.current === "pending" &&
    currentStatus === "completed"
  ) {
    alert("Generation Completed");
  }

  if (
    previousStatus.current === "pending" &&
    currentStatus === "failed"
  ) {
    alert("Generation Failed");
  }

  previousStatus.current = currentStatus;
}, [data?.[0]?.status]);
  return (
    <div className="h-full overflow-y-auto bg-zinc-950 p-4 text-left text-white sm:p-5 lg:p-6">
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-4">
        <section className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-5 shadow-lg shadow-black/20 lg:p-6">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-3xl">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-orange-400">
                Dashboard
              </p>
              <h1 className="mt-3 text-3xl font-semibold leading-tight text-white lg:text-5xl">
                Paste a video link to get started
              </h1>
              <p className="mt-3 text-sm text-zinc-400 lg:text-base">
                Generate short clips with AI using your source video URL.
              </p>
            </div>
            {/* <Link
              to="/dashboard/gen_video"
              className="inline-flex rounded-lg bg-zinc-800 px-4 py-2 text-sm font-semibold text-orange-300 transition hover:bg-zinc-700"
            >
              View videos
            </Link> */}
          </div>

          <div className="mt-5 grid gap-3 md:grid-cols-[1fr_auto]">
            <input
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="Paste YouTube, Twitch, Kick, or video URL..."
              aria-label="Video URL"
              className="min-h-12 w-full rounded-lg border border-zinc-800 bg-zinc-950 px-4 text-white outline-none placeholder:text-zinc-500 focus:border-orange-500 focus:ring-2 focus:ring-orange-500/20"
            />
       
          </div>
               <button
              onClick={checkTheUrl}
              className="min-h-12 w-full rounded-lg bg-orange-500 px-6 font-semibold text-zinc-950 transition hover:bg-orange-400"
            >
              Generate
            </button>
        </section>

        <section className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-5 lg:p-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-xl font-semibold text-white">Recent activity</h2>
              <p className="mt-1 text-sm text-zinc-400">
                Latest generated videos and processing status.
              </p>
            </div>
            <Link
              to="/dashboard/gen_video"
              className="rounded-lg bg-zinc-800 px-3 py-2 text-sm text-orange-300 transition hover:bg-zinc-700"
            >
              View all
            </Link>
          </div>

 <div className="mt-4 grid gap-3">
  {isLoading ? (
    <div className="flex items-center justify-center py-8">
      <Loader2 className="h-6 w-6 animate-spin text-zinc-400" />
      <span className="ml-2 text-zinc-400">Loading...</span>
    </div>
  ) : data?.length > 0 ? (
    data.map((val: any) => {
      // Calculate progress
      const progress = Math.min(Math.round(val?.progress || 0), 100);
      
      // Format date
      const formatDate = (dateString: string) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', { 
          month: 'short', 
          day: 'numeric',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        });
      };

      // Get status color based on your actual status values
      const getStatusColor = (status: string) => {
        const statusLower = status?.toLowerCase() || '';
        
        // Completed states
        if (statusLower === 'completed') {
          return 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20';
        }
        if (statusLower === 'partially completed') {
          return 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20';
        }
        
        // Failed states
        if (statusLower === 'failed') {
          return 'bg-red-500/10 text-red-400 border-red-500/20';
        }
        
        // Processing states
        if (
          statusLower === 'processing' ||
          statusLower === 'downloading video' ||
          statusLower === 'transcribing' ||
          statusLower === 'ai processing' ||
          statusLower === 'generating clips'
        ) {
          return 'bg-blue-500/10 text-blue-400 border-blue-500/20';
        }
        
        // Completed sub-stages (downloaded, transcribed, ai processed)
        if (
          statusLower === 'video downloaded' ||
          statusLower === 'transcribed' ||
          statusLower === 'ai processed'
        ) {
          return 'bg-purple-500/10 text-purple-400 border-purple-500/20';
        }
        
        // Default pending
        return 'bg-amber-500/10 text-amber-400 border-amber-500/20';
      };

      // Get stage icon based on current_stage
      const getStageIcon = (stage: string) => {
        if (!stage) return <Clock className="h-3.5 w-3.5" />;
        const stageLower = stage.toLowerCase();
        
        if (stageLower.includes('prepare')) return <Clock className="h-3.5 w-3.5" />;
        if (stageLower.includes('download')) return <Download className="h-3.5 w-3.5" />;
        if (stageLower.includes('transcrib')) return <Mic className="h-3.5 w-3.5" />;
        if (stageLower.includes('ai processing') || stageLower.includes('analyzing')) return <Brain className="h-3.5 w-3.5" />;
        if (stageLower.includes('generating') || stageLower.includes('clips')) return <Scissors className="h-3.5 w-3.5" />;
        if (stageLower.includes('complete') || stageLower.includes('successfully')) return <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />;
        if (stageLower.includes('failed')) return <XCircle className="h-3.5 w-3.5 text-red-400" />;
        if (stageLower.includes('clip')) return <Film className="h-3.5 w-3.5" />;
        
        return <Sparkles className="h-3.5 w-3.5" />;
      };

      // Get human-readable status label
      const getStatusLabel = (status: string) => {
        const statusLower = status?.toLowerCase() || '';
        
        // Exact matches from your enum
        const statusMap: Record<string, string> = {
          'pending': 'Pending',
          'downloading video': 'Downloading',
          'video downloaded': 'Downloaded',
          'transcribing': 'Transcribing',
          'transcribed': 'Transcribed',
          'ai processing': 'AI Processing',
          'ai processed': 'AI Processed',
          'generating clips': 'Generating Clips',
          'processing': 'Processing',
          'partially completed': 'Partially Complete',
          'completed': 'Complete',
          'failed': 'Failed'
        };
        
        return statusMap[statusLower] || status || 'Pending';
      };

      // Get stage display text (clean version)
      const getStageDisplay = (stage: string) => {
        if (!stage) return 'Preparing your request...';
        return stage;
      };
      // Check if status is terminal (completed or failed)
      const isTerminal = val?.status?.toLowerCase() === 'completed' || 
                         val?.status?.toLowerCase() === 'failed';

      // Check if status is processing
      const isProcessing = !isTerminal;
      const thumbnail = getYouTubeThumbnail(val?.thumbnail)
      return (
        <Link 
        to='/dashboard/gen_video'
          key={val?.task_id} 
          className="group rounded-lg border border-zinc-800 bg-zinc-950/50 p-4 transition-all duration-200 hover:border-zinc-700 hover:bg-zinc-950"
        >
          <div className="flex items-start gap-4">
            {/* Thumbnail */}
            {val?.thumbnail ? (
              <img 
                src={thumbnail||"placholder"} 
                alt="Thumbnail"
                className="h-16 w-28 flex-shrink-0 rounded-lg object-cover border border-zinc-800"
              />
            ) : (
              <div className="h-16 w-28 flex-shrink-0 rounded-lg bg-zinc-800/50 flex items-center justify-center border border-zinc-800">
                <Film className="h-6 w-6 text-zinc-600" />
              </div>
            )}

            {/* Content */}
            <div className="flex-1 min-w-0">
              {/* Title and Status */}
              <div className="flex items-start justify-between gap-2">
                <h3 className="text-sm font-medium text-white truncate">
                  {val?.video_title || val?.title || 'Untitled Video'}
                </h3>
                <span className={`flex-shrink-0 rounded-full border px-2.5 py-0.5 text-xs font-medium ${getStatusColor(val?.status)}`}>
                  {getStatusLabel(val?.status)}
                </span>
              </div>

              {/* Date and Stage */}
              <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-zinc-400">
                <span className="flex items-center gap-1">
                  <Calendar className="h-3 w-3" />
                  {formatDate(val?.created_at)}
                </span>
                <span className="flex items-center gap-1">
                  {getStageIcon(val?.current_stage)}
                  <span className="truncate max-w-[200px]">
                    {getStageDisplay(val?.current_stage)}
                  </span>
                </span>
              </div>

              {/* Progress Bar - Only show if processing */}
              {isProcessing && (
                <div className="mt-3 space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-zinc-500">Progress</span>
                    <span className="font-mono text-xs text-zinc-300">
                      {progress}%
                    </span>
                  </div>
                  <div className="relative h-1.5 w-full overflow-hidden rounded-full bg-zinc-800">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-blue-500/80 to-purple-500/80 transition-all duration-500 ease-out"
                      style={{ width: `${progress}%` }}
                    >
                      {progress > 0 && progress < 100 && (
                        <div className="absolute inset-0 animate-shimmer bg-gradient-to-r from-transparent via-white/10 to-transparent" />
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Show completion status for completed */}
              {val?.status?.toLowerCase() === 'completed' && (
                <div className="mt-3 flex items-center gap-2 text-xs text-emerald-400">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>All clips generated successfully</span>
                </div>
              )}
              
              {/* Show partial completion status */}
              {val?.status?.toLowerCase() === 'partially completed' && (
                <div className="mt-3 flex items-center gap-2 text-xs text-yellow-400">
                  <AlertCircle className="h-4 w-4" />
                  <span>Some clips generated successfully</span>
                </div>
              )}
              
              {/* Show failed status */}
              {val?.status?.toLowerCase() === 'failed' && (
                <div className="mt-3 flex items-center gap-2 text-xs text-red-400">
                  <XCircle className="h-4 w-4" />
                  <span>Processing failed. Please try again.</span>
                </div>
              )}
            </div>
          </div>
        </Link>
      );
    })
  ) : (
    <div className="text-center py-8 text-zinc-500 text-sm">
      No tasks created yet
    </div>
  )}
</div>
        </section>
      </div>
    </div>
  )
}

export default DashboardHome
