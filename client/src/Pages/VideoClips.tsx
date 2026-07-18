import { useQuery } from '@tanstack/react-query';
import React from 'react';
import Spinner from '../components/spinner';
import { Route } from '../routes/_protected/dashboard/videoclips/$video_Id';

const formatDuration = (duration: string | number) => {
  const seconds = typeof duration === 'string' ? Number(duration) : duration;
  if (Number.isNaN(seconds)) return String(duration);
  const totalSeconds = Math.floor(seconds);
  const minutes = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${minutes}:${secs.toString().padStart(2, '0')}`;
};

const VideoClips = () => {
  const { video_Id } = Route.useParams();
  const [activeClip, setActiveClip] = React.useState<any | null>(null);
  const modalVideoRef = React.useRef<HTMLVideoElement | null>(null);
 
  React.useEffect(() => {
    if (activeClip && modalVideoRef.current) {
      void modalVideoRef.current.play();
    }
  }, [activeClip]);

  const openClip = (clip: any) => {
    setActiveClip(clip);
  };

  const closeClip = () => {
    if (modalVideoRef.current) {
      modalVideoRef.current.pause();
    }
    setActiveClip(null);
  };

  const { data, isLoading, error } = useQuery({
  queryKey:['get-video-clip'],
  queryFn:async()=>{
    if( !video_Id) return alert("Video id is not found")
  const response  =  await fetch(`${import.meta.env.VITE_API_BASE_URL}/videos/clips/${video_Id}`,{
    credentials:'include'
  })
  if(!response.ok) throw new Error('Failed while fetching video_clips')
   return response.json()
  }

})
console.log(data)
if (error){
  console.log(error)
}
const handleDownloadButton = async(video_url:string,title:string)=>{
 const response  = await fetch(`${import.meta.env.VITE_API_BASE_URL}/video/clips/download`,{
  method:'POST',
  body:JSON.stringify({
  filename:title,
  video_url:video_url
  }),
  credentials:"include",
  headers:{
      'Content-Type': 'application/json',
    },
 })
  const { url } = await response.json();
  // trigger browser download directly from Cloudinary's CDN
  const a = document.createElement("a");
  a.href = url;
  a.download = title; // hint only; fl_attachment already forces download
  document.body.appendChild(a);
  a.click();
  a.remove();
}
  return (
    <div className="min-h-screen bg-zinc-950 text-white ">
      {/* Header */}
      <div className="max-w-7xl  px-4 sm:px-6 lg:px-8  pb-10">
        <h1 className="text-3xl sm:text-4xl font-bold bg-gradient-to-r from-orange-400 to-amber-500 bg-clip-text text-transparent">
          Your Video Clips
        </h1>
        <p className="text-zinc-400 mt-2 text-sm sm:text-base">
          Manage and preview all your generated short clips
        </p>
      </div>

      {/* Video Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-4 2xl:grid-cols-5 gap-5 sm:gap-6">
          {isLoading ? (
            <h1>
              <Spinner size="md" />
            </h1>
          ) : data?.map((clip: any) => (
            <div
              key={clip.clips_id}
              className="group flex h-full flex-col overflow-hidden rounded-3xl border border-zinc-800 bg-zinc-900/80 shadow-lg shadow-black/20 transition-all duration-300 hover:border-orange-500/50 hover:shadow-orange-500/10"
            >
              <button
                type="button"
                className="relative aspect-[9/16] w-full overflow-hidden bg-black"
                onClick={() => openClip(clip)}
                aria-label={`Open clip ${clip.clip_title || clip.title}`}
              >
                <video
                  src={clip.clip_url}
                  muted
                  loop
                  playsInline
                  preload="metadata"
                  className="h-full w-full object-cover"
                />

                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />

                <div className="absolute bottom-3 right-3 rounded-lg bg-black/80 px-2.5 py-1 text-xs font-mono tracking-tight text-white">
                  {formatDuration(clip.clip_duration)}
                </div>
              </button>

              <div className="flex flex-1 flex-col p-4">
                <h3 className="line-clamp-2 text-base font-semibold leading-tight text-white transition-colors group-hover:text-orange-400">
                  {clip.clip_title || clip.title}
                </h3>

                <div className="mt-auto flex items-center justify-between pt-4 text-sm text-zinc-400">
                  <span className="text-zinc-500">Ready to share</span>
                  <button
                    onClick={() => handleDownloadButton(clip.clip_url, clip.clip_title)}
                    className="inline-flex items-center gap-2 font-medium text-orange-400 transition-colors hover:text-orange-300"
                  >
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16V4m0 0L3 8m4-4l4 4m6 8v-5m0 0l4-4m-4 4l-4-4" />
                    </svg>
                    <span>Export</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Modal Player */}
      {activeClip && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="relative w-full max-w-5xl overflow-hidden rounded-[2rem] bg-zinc-950/95 border border-white/10 shadow-2xl">
            <button
              type="button"
              onClick={closeClip}
              className="absolute right-4 top-4 z-20 rounded-full bg-black/70 px-3 py-2 text-white transition hover:bg-white/10"
              aria-label="Close video modal"
            >
              ✕
            </button>
            <div className="relative bg-black">
              <video
                ref={modalVideoRef}
                src={activeClip.clip_url}
                controls
                autoPlay
                playsInline
                className="w-full max-h-[75vh] bg-black"
              />
            </div>
            <div className="p-6">
              <h2 className="text-2xl font-semibold text-white">
                {activeClip.clip_title || activeClip.title}
              </h2>
              <p className="mt-2 text-sm text-zinc-400">
                Duration: {formatDuration(activeClip.clip_duration)}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Empty State */}
      {data?.length === 0 && (
        <div className="flex flex-col items-center justify-center h-96 text-center px-4">
          <div className="text-7xl mb-6">🎬</div>
          <h3 className="text-2xl font-semibold mb-3">No clips yet</h3>
          <p className="text-zinc-400 max-w-xs">
            Upload a video and let AI create amazing short clips for you
          </p>
        </div>
      )}
    </div>
  );
};

export default VideoClips;
