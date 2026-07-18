import re,tempfile,os,json,subprocess,time,asyncio
from celery import Celery
from fastapi import HTTPException,Depends
from yt_dlp import YoutubeDL
from .task_service import upload_video_to_cloudinary, download_video_from_url,speech_to_text,text_to_viral_content,get_face_track,smooth,smart_crop_clip
from testing import test
from config.sqlAchemy_db_connection import get_db,SyncSessionLocal
from sqlalchemy import select
from models.videos import VideoClip, ClipStatus
from models.task_generation import ClipGeneration, GenerationStatus,CurrentStages
from testing.test import reset_timings, timer_ctx, summary_report
from config.redis_config import update_task_status_in_redis
app = Celery(
        'tasks',
        broker=os.getenv('CELERY_BROKER_URL', 'redis://localhost:6379/0'),
        backend=os.getenv('CELERY_RESULT_BACKEND', 'redis://localhost:6379/0')
)
     
def store_clip_sync(task_id, video_id, output_files): 
    db = SyncSessionLocal()
    try:
                for clips in output_files:
                    new_clip = VideoClip(
                        clip_title=clips['clip_title'],
                        clip_url=clips['url'],
                        clip_duration=clips['clip_duration'],
                        video_id=video_id,
                        generation_id=task_id
                    )
                    db.add(new_clip)
                db.commit()
    finally:
                db.close() 


def safe_file_title(title: str) -> str:
    safe_title = re.sub(r'[<>:"/\\|?*]+', '', title).strip()
    safe_title = re.sub(r"\s+", " ", safe_title)
    return safe_title[:120] or "clip"


def update_generation_status(task_id: str, user_id:str, status: GenerationStatus,progress:float, current_stage:str|None, video_path: str | None = None):
    db = SyncSessionLocal()
    try:
        job = db.get(ClipGeneration, task_id)
        if job:
            job.status = status
            job.progress=progress
            job.current_stage=current_stage
            if video_path is not None:
                job.video_path = video_path
            db.commit()
            update_task_status_in_redis(user_id,task_data={
                "task_id" :task_id,
                "title": job.video.video_title,
                "status":job.status,
                "thumbnail":job.video.thumbnail,
                "progress":job.progress,
                "current_stage":job.current_stage,
                "created_at":job.created_at.isoformat()

            })
        return job
    except Exception:
        db.rollback()
        raise
    finally:
        db.close()


def get_generation_job(task_id: str):
    db = SyncSessionLocal()
    try:
        return db.get(ClipGeneration, task_id)
    finally:
        db.close()


def create_or_update_clip(task_id: str, video_id: str, clip: dict, status: ClipStatus, clip_url: str | None = None):
    db = SyncSessionLocal()
    try:
        title = clip.get("title") or clip.get("hook") or "Untitled clip"
        duration = float(clip.get("clip_duration") or (clip["clip_end"] - clip["clip_start"]))
        existing = db.execute(
            select(VideoClip).where(
                VideoClip.generation_id == task_id,
                VideoClip.video_id==video_id,
                VideoClip.clip_title == title,
            )
        ).scalar_one_or_none()

        if existing:
            if (
                existing.clip_status == ClipStatus.completed
                and existing.clip_url
                and status == ClipStatus.pending
            ):
                return existing
            existing.clip_status = status
            existing.clip_url = clip_url
            existing.clip_duration = duration
            db.commit()
            db.refresh(existing)
            return existing

        new_clip = VideoClip(
            clip_title=title,
            clip_url=clip_url,
            clip_duration=duration,
            video_id=video_id,
            generation_id=task_id,
            clip_status=status,
        )
        db.add(new_clip)
        db.commit()
        db.refresh(new_clip)
        return new_clip
    except Exception:
        db.rollback()
        raise
    finally:
        db.close()

              
        
@app.task(bind=True)
def split_video(self, video_url: str, durationStart:int, durationEnd:int, frameSize:str, video_id:str,user_id:str):
    task_id = self.request.id
    job_dir = os.path.join("D:\\temp_processing", task_id)
    download_folder = os.path.join(job_dir, "downloads")
    output_folder = os.path.join(job_dir, "output")
    transcript_path = os.path.join(job_dir, "transcript.json")
    ai_clips_path = os.path.join(job_dir, "ai_clips.json")


    reset_timings()
    print("\n Pipeline Stage Timer — Demo\n")
    try:
        os.makedirs(download_folder, exist_ok=True)
        os.makedirs(output_folder, exist_ok=True)

        job = get_generation_job(task_id)
        if not job:
            raise Exception(f"Clip generation job not found: {task_id}")

        download_video = job.video_path
       #checking the same video is already existed if it is same video do not donwload it else download and
       #safe its path to the db
        if download_video and os.path.exists(download_video):
            print(f"Using already downloaded video: {download_video}")
        else:
            with timer_ctx("Video download"):
                update_generation_status(task_id,user_id, GenerationStatus.downloading_video,progress=5,current_stage=CurrentStages.DOWNLOADING_VIDEO.value)
                download_video = download_video_from_url(video_url, download_folder)

            if isinstance(download_video, dict):
                update_generation_status(task_id,user_id, GenerationStatus.failed,progress=0,current_stage=CurrentStages.FAILED.value)
                raise Exception(f"Video download failed: {download_video.get('message', 'Unknown error')}")

            update_generation_status(task_id,user_id, GenerationStatus.video_downloaded,progress=10,current_stage=CurrentStages.VIDEO_DOWNLOADED.value, video_path=download_video)

#check the same transcript is already existed if yes use it else run transcribe function
        if os.path.exists(transcript_path):
            with open(transcript_path, "r", encoding="utf-8") as f:
                transcript = json.load(f)
            print("Using cached transcript")
        else:
            update_generation_status(task_id,user_id, GenerationStatus.transcribing,progress=15,current_stage=CurrentStages.TRANSCRIBING.value)
            with timer_ctx("Speech to text"):
                transcript = speech_to_text(
                    download_video,
                    job_dir,
                    checkpoint_path=os.path.join(job_dir, "transcript_checkpoint.json"),
                )
            with open(transcript_path, "w", encoding="utf-8") as f:
                json.dump(transcript, f, indent=2)
            update_generation_status(task_id,user_id, GenerationStatus.transcribed,progress=35,current_stage=CurrentStages.TRANSCRIBED.value)

            # print(transcript)
#check the same ai_clip.json file is already existed if yes use it else run ai_content function

        if os.path.exists(ai_clips_path):
            with open(ai_clips_path, "r", encoding="utf-8") as f:
                content = json.load(f)
            print("Using cached AI clip plan")
        else:
            update_generation_status(task_id,user_id, GenerationStatus.ai_processing,progress=40,current_stage=CurrentStages.AI_PROCESSING.value)
            with timer_ctx("Viral content generation"):
                content  =  text_to_viral_content(transcript,durationStart,durationEnd)
            with open(ai_clips_path, "w", encoding="utf-8") as f:
                json.dump(content, f, indent=2)
            update_generation_status(task_id,user_id, GenerationStatus.ai_processed,progress=48,current_stage=CurrentStages.AI_PROCESSED.value)


        update_generation_status(task_id,user_id, GenerationStatus.generating_clips,progress=50,current_stage=f"Creating {len(content)} clips...")
        successful_clips = 0
        failed_clips = 0
        total_clips=len(content)
        for index, clip in enumerate(content, start=1):
            try:
                existing_clip = create_or_update_clip(task_id, video_id, clip, ClipStatus.pending)
                if existing_clip.clip_url and existing_clip.clip_status == ClipStatus.completed:
                    successful_clips += 1
                    continue

                print(clip["clip_start"],clip["clip_end"])
                safe_title = safe_file_title(f"{index}_{clip['title']}")
                raw_file=  os.path.join(output_folder,f"{safe_title}_raw.mp4")
                output_file = os.path.join(output_folder, f"{safe_title}.mp4")
                with timer_ctx(f"FFmpeg clip creation: {safe_title}"):
                    command = [
                        'ffmpeg', '-y',
                        '-ss', str(clip["clip_start"]),
                        '-t', str(clip["clip_end"]-clip["clip_start"]),
                        '-i', download_video,
                        '-vf', 'scale=1280:-2',
                        '-c:v', 'libx264',
                        '-c:a', 'aac',
                        raw_file
                    ]
                    subprocess.run(command, check=True, capture_output=True, text=True)
                # with timer_ctx(f"Face tracking: {safe_title}"):
                #     face_positions = get_face_track(raw_file)

                # with timer_ctx(f"Face smoothing: {safe_title}"):
                #     smoothed = smooth(face_positions, window=15)
                
                with timer_ctx(f"Smart crop + motion tracking: {safe_title}"):
                    smart_crop_clip(raw_file,output_file,video_file=download_video, target_ratio=frameSize)
                with timer_ctx(f"Cloudinary upload: {safe_title}"):
                    clip_url = upload_video_to_cloudinary(output_file,clip['title'])

                create_or_update_clip(
                    task_id,
                    video_id,
                    clip,
                    ClipStatus.completed,
                    clip_url=clip_url["result"],
                )
                successful_clips += 1
                progress = 50 + (index / total_clips * 50)   # this gives 50% to 100%
                update_generation_status(task_id,user_id, GenerationStatus.generating_clips, 
                                   progress=round(progress, 1),
                                   current_stage=f"Clip {index}/{total_clips} done")
            except Exception as clip_exc:
                failed_clips += 1
                print(f"Clip failed: {clip.get('title', 'Untitled clip')} - {clip_exc}")
                create_or_update_clip(task_id, video_id, clip, ClipStatus.failed, clip_url=None)
                continue

        db = SyncSessionLocal()
        try:
            job = db.get(ClipGeneration, task_id)
            if job:
                if job.video_path and os.path.exists(job.video_path):
                    os.remove(job.video_path)
                job.video_path = None
                if failed_clips and successful_clips:
                    job.status = GenerationStatus.partially_completed
                elif successful_clips:
                    job.status = GenerationStatus.completed
                    update_generation_status(task_id, user_id,status=GenerationStatus.completed, progress=100,current_stage=CurrentStages.COMPLETED.value)
                else:
                    job.status = GenerationStatus.failed
                db.commit()
                if job.status==GenerationStatus.partially_completed:
                     update_task_status_in_redis(user_id,task_data={
                "task_id" :task_id,
                "title": job.video.video_title,
                "status":GenerationStatus.partially_completed,
                "progrss":95,
                "current_stage":CurrentStages.PARTIALLY_COMPLETED,
                "created_at":job.created_at.isoformat()

            })
                elif job.status==GenerationStatus.completed:
                         update_task_status_in_redis(user_id,task_data={
                "task_id" :task_id,
                "title": job.video.video_title,
                "status":GenerationStatus.completed,
                "progrss":100,
                "current_stage":CurrentStages.COMPLETED.value,
                "created_at":job.created_at.isoformat()

            })
                else:
                         update_task_status_in_redis(user_id,task_data={
                "task_id" :task_id,
                "title": job.video.video_title,
                "status":GenerationStatus.failed,
                "progrss":0,
                "current_stage":CurrentStages.FAILED,
                "created_at":job.created_at.isoformat()

            })
        except Exception:
            db.rollback()
            raise
        finally:
            db.close()
        summary_report()
        return {
            "status":"Success" if successful_clips else "Error",
            "message":"Clips processed",
            "completed_clips": successful_clips,
            "failed_clips": failed_clips,
        }
    except subprocess.CalledProcessError as e:
        error_msg = e.stderr[-3000:] if e.stderr[-3000:] else str(e)
        print(f"An error occurred: {error_msg}")
        try:
            with timer_ctx("Update generation status"):
                update_generation_status(task_id, user_id, GenerationStatus.failed,progress=0,current_stage=CurrentStages.FAILED.value)

        finally:
            summary_report()
        return {"status": "Error", "detail": error_msg}
        
    except Exception as exc:
        try:
            with timer_ctx("Update generation status"):
                update_generation_status(task_id, user_id, GenerationStatus.failed,progress=0,current_stage=CurrentStages.FAILED.value)
        finally:
            summary_report()
        print(f"Unexpected error: {exc}")
        update_generation_status(task_id, user_id, GenerationStatus.failed,progress=0,current_stage=CurrentStages.FAILED.value)
        return {"status": "Error", "detail": str(exc)}
   
   
   
   
   
   
   
   
   
   
   
   
   
   
   
   
   
   
   
   





       
       

        
        
        
        
        
        
        
        
        
        
        
        
        

        # # 1. Safely convert duration to an integer to fix the calculation crash
        # duration_int = int(duration)
        # # 2. Get total duration of the original video using ffprobe
        # probe_cmd = [
        #     'ffprobe', '-v', 'error', 
        #     '-show_entries', 'format=duration', 
        #     '-of', 'default=noprint_wrappers=1:nokey=1', 
        #     download_video
        # ]
        # total_duration = float(subprocess.check_output(probe_cmd).decode('utf-8').strip())#duration in seconds
        
        # # 3. Iterate through segments manually 
        # current_time = 0
        # segment_index = 0
        # output_files = []
        
        # print("Video clipping Start...")
               
        # while current_time < total_duration:
        #     output_file = os.path.join(output_folder, f'clip_{segment_index:03d}.mp4')
        #     command = [
        #         'ffmpeg', '-y',
        #         '-ss', str(current_time), 
        #         '-t', str(duration_int), 
        #         '-i', download_video,
        #         '-c:v', 'libx264',
        #         '-c:a', 'aac',
        #         output_file
        #     ]
            
        #     subprocess.run(command, check=True, capture_output=True, text=True)
        #     output_files.append(output_file)# for showing result to user
            
        #     current_time += duration_int  # Math works perfectly now! 0+=50= 50
        #     segment_index += 1
            
        # print("Video is processed")
        # return {
        #     "status": "Success",
        #     "results": output_files
        # }   
