import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Play, Pause, Target, Sparkles } from 'lucide-react';

const aspectRatios = [
  { label: '16:9 Landscape', className: 'aspect-video' },
  { label: '9:16 Portrait',  className: 'aspect-[9/16] max-h-[620px]' },
  { label: '1:1 Square',     className: 'aspect-square' },
  { label: '4:5 Social',     className: 'aspect-[4/5] max-h-[580px]' },
];

const VideoOptimization = () => {
  const [activeRatio, setActiveRatio] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const videoRef = useRef<HTMLVideoElement>(null);

  const currentRatio = aspectRatios[activeRatio];

// ✨ NEW: controls visibility state + timer ref
const [controlsVisible, setControlsVisible] = useState(false);
const hideTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

// ─── Clean up timer on unmount ──────────────────────────────
useEffect(() => {
  return () => {
    if (hideTimerRef.current) {
      clearTimeout(hideTimerRef.current);
      hideTimerRef.current = null;
    }
  };
}, []);

// ─── Helpers to show/hide controls with optional delay ──────
const showControls = useCallback(() => {
  if (hideTimerRef.current) {
    clearTimeout(hideTimerRef.current);
    hideTimerRef.current = null;
  }
  setControlsVisible(true);
}, []);

const hideControls = useCallback((delay = 0) => {
  if (hideTimerRef.current) {
    clearTimeout(hideTimerRef.current);
    hideTimerRef.current = null;
  }
  if (delay > 0) {
    hideTimerRef.current = setTimeout(() => {
      setControlsVisible(false);
      hideTimerRef.current = null;
    }, delay);
  } else {
    setControlsVisible(false);
  }
}, []);

// ─── Toggle play/pause (extended) ────────────────────────────
const togglePlay = useCallback(() => {
  const video = videoRef.current;
  if (!video) return;

  const newPlayingState = !isPlaying;
  setIsPlaying(newPlayingState);

  if (newPlayingState) {
    video.play().catch(() => {});
  } else {
    video.pause();
  }

  // Show controls as feedback, then hide after 2.5s
  showControls();
  hideControls(2500);
}, [isPlaying, showControls, hideControls]);

// ─── Sync isPlaying with video events (safety) ───────────────
useEffect(() => {
  const video = videoRef.current;
  if (!video) return;

  const handlePlay = () => setIsPlaying(true);
  const handlePause = () => setIsPlaying(false);
  const handleEnded = () => {
    setIsPlaying(false);
    showControls();
    hideControls(3000);
  };

  video.addEventListener('play', handlePlay);
  video.addEventListener('pause', handlePause);
  video.addEventListener('ended', handleEnded);

  return () => {
    video.removeEventListener('play', handlePlay);
    video.removeEventListener('pause', handlePause);
    video.removeEventListener('ended', handleEnded);
  };
}, [showControls, hideControls]);
  useEffect(() => {
  const video = videoRef.current;
  if (!video) return;

  const handleKeyDown = (e: KeyboardEvent) => {
    if (e.key === ' ' || e.key === 'Space') {
      e.preventDefault();
      togglePlay();
    }
  };
  video.addEventListener('keydown', handleKeyDown);
  return () => video.removeEventListener('keydown', handleKeyDown);
}, [togglePlay]);
  // Auto-play and loop video
 useEffect(() => {
  const video = videoRef.current;
  if (!video) return;
  video.muted = true;
  video.loop = true;
  video.playsInline = true;
  if (isPlaying) {
    video.play().catch(() => {});
  } else {
    video.pause();
  }
}, [isPlaying]);

  return (
    <section className=" py-20 px-4 overflow-hidden">
      <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-12 lg:gap-16 items-start">
        
        {/* Left Side - Content */}
        <div className="space-y-8 pt-4">
          <div className="inline-flex items-center gap-2 rounded-full border border-orange-500/30 bg-orange-500/10 px-4 py-1.5">
            <span className="text-orange-400">✦</span>
            <span className="text-xs md:text-sm font-bold uppercase tracking-widest text-orange-400">
              SMART REFRAME
            </span>
          </div>

          <h2 className="font-display text-3xl md:text-5xl lg:text-6xl font-bold tracking-tight text-on-surface leading-tight">
            Optimized for Every <span className="text-primary font-bold">Platform</span>
          </h2>

          <p className="text-base md:text-lg text-on-surface-variant max-w-lg">
            Instantly reframe your content for YouTube, TikTok, Instagram, and more with AI-powered precision.
          </p>

          <div className="space-y-8 pt-6">
            <Feature 
              icon={<Target className="w-8 h-8 text-orange-500" />}
              title="AI Focal Point Detection"
              desc="Our neural network tracks the most important action to keep it centered."
            />
            <Feature 
              icon={<Sparkles className="w-8 h-8 text-orange-500" />}
              title="Lossless Quality"
              desc="Smart upscaling ensures your clips look crisp even when cropped."
            />
          </div>
        </div>

        {/* Right Side - Video Preview */}
        <div className="relative flex flex-col items-center">
          <div className="relative w-full max-w-[520px] mx-auto rounded-3xl overflow-hidden border border-gray-800 bg-black shadow-2xl">
            
            {/* Video Container - Fixed max height to prevent overflow */}
             <div
    className={`relative mx-auto bg-zinc-950 transition-all duration-700 ease-out overflow-hidden ${currentRatio.className}`}
    style={{ maxHeight: '620px' }}
    onMouseEnter={showControls}          // ✨ show on hover
    onMouseLeave={() => hideControls(1000)} // ✨ hide after 1s grace
  >
    <video
      ref={videoRef}
      src="/videos/video_opt.mp4"
      className="w-full h-full object-cover"
      autoPlay
      muted
      loop
      playsInline
      onClick={togglePlay}               // ✨ click video toggles too
    />

    {/* Play/Pause Overlay – conditionally visible with smooth transition */}
    <button
      onClick={(e) => {
        e.stopPropagation(); // avoid double‑trigger
        togglePlay();
      }}
      className={`
        absolute inset-0 flex items-center justify-center
        bg-black/30 hover:bg-black/50 transition-all duration-300
        ${controlsVisible ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}
      `}
      aria-label={isPlaying ? 'Pause' : 'Play'}
    >
      <div className="w-16 h-16 rounded-full bg-white/90 flex items-center justify-center group-hover:scale-110 transition-transform">
        {isPlaying ? (
          <Pause className="w-8 h-8 text-black hi" />
        ) : (
          <Play className="w-8 h-8 text-black ml-1" />
        )}
      </div>
    </button>
  </div>

            {/* Aspect Ratio Buttons */}
            <div className="flex flex-wrap gap-3 justify-center mt-6 px-4 pb-6">
              {aspectRatios.map((ratio, index) => (
                <button
                  key={index}
                  onClick={() => setActiveRatio(index)}
                  className={`px-5 py-2.5 rounded-2xl text-sm font-medium transition-all duration-200 whitespace-nowrap ${
                    activeRatio === index 
                      ? 'bg-orange-500 text-white shadow-lg shadow-orange-500/50' 
                      : 'bg-zinc-900 hover:bg-zinc-800 text-gray-300 border border-zinc-700'
                  }`}
                >
                  {ratio.label}
                </button>
              ))}
            </div>
          </div>

          <p className="text-center text-gray-500 text-sm mt-5">
            Click buttons to preview different aspect ratios
          </p>
        </div>
      </div>
    </section>
  );
};

// Reusable Feature
function Feature({ icon, title, desc }: { 
  icon: React.ReactNode; 
  title: string; 
  desc: string;
}) {
  return (
    <div className="flex gap-5">
      <div className="mt-1">{icon}</div>
      <div>
        <h3 className="text-base font-bold md:text-base mb-1 ">{title}</h3>
        <p className=" text-on-surface-variant font-bold leading-relaxed">{desc}</p>
      </div>
    </div>
  );
}

export default VideoOptimization;