
from fastapi import HTTPException
from config.cloudinary_config import load_cloudinary_config
import cloudinary.uploader
from yt_dlp import YoutubeDL
from yt_dlp.utils import DownloadError
from fastapi import HTTPException
from faster_whisper import WhisperModel
import cv2,re,subprocess,math,os,json,urllib.request
import mediapipe as mp
import numpy as np
from mediapipe.tasks import python
from mediapipe.tasks.python import vision
import cv2

import urllib.request
import os

_model = None




def sanitize_public_id(title: str) -> str:
   sanitized = re.sub(r"[^A-Za-z0-9_-]+", "_", title).strip("_")
   sanitized = re.sub(r"_+", "_", sanitized)
   return sanitized or "video_clip"

def upload_video_to_cloudinary(path:str,title:str):
   load_cloudinary_config()
   try:
       upload_result = cloudinary.uploader.upload(
          path,
          resource_type = 'video',
          public_id=sanitize_public_id(title)
       )
       return {
       "result": upload_result['secure_url'],
        "duration" : upload_result['duration']
        }
   except Exception as e:
      raise HTTPException(status_code=400,detail=str(e))
    
def get_model():
    """Load once, reuse across all jobs."""
    global _model
    if _model is None:
        _model = WhisperModel("base", device="cpu", compute_type="int8")
    return _model

def get_duration(path: str) -> float:
    cmd = ["ffprobe", "-v", "error", "-show_entries", "format=duration",
           "-of", "default=noprint_wrappers=1:nokey=1", path]
    out = subprocess.run(cmd, check=True, capture_output=True, text=True)
    return float(out.stdout.strip())

def video_to_audio_chunks(video_path: str,job_dir, chunk_length: int = 600):
    """Single ffmpeg call: video -> segmented, whisper-ready audio chunks."""
    audio_chunks_folder = os.path.join(job_dir,"audio_chunks")
    os.makedirs(audio_chunks_folder, exist_ok=True)
    out_pattern = os.path.join(audio_chunks_folder, "chunk_%03d.wav")
    cmd = [
        "ffmpeg", "-y", "-i", video_path,
        "-vn",
        "-f", "segment",
        "-segment_time", str(chunk_length),
        "-ac", "1", "-ar", "16000",
        "-c:a", "pcm_s16le",
        "-reset_timestamps", "1",
        out_pattern
    ]
    subprocess.run(cmd, check=True, capture_output=True)

    duration = get_duration(video_path)
    print(duration)
    n_chunks = math.ceil(duration / chunk_length)
    return [
        (os.path.join(audio_chunks_folder, f"chunk_{i:03d}.wav"), i * chunk_length)
        for i in range(n_chunks)
        if os.path.exists(os.path.join(audio_chunks_folder, f"chunk_{i:03d}.wav"))
    ]


def transcribe_chunk(model, chunk_path: str, offset: float):
    segments, info = model.transcribe(
        chunk_path, beam_size=5,
        vad_filter=True,
        vad_parameters=dict(min_silence_duration_ms=500)
    )
    return [{"start": round(s.start + offset, 2),
             "end": round(s.end + offset, 2),
             "text": s.text.strip()} for s in segments]


#stage 1
def download_video_from_url(video_url: str, download_folder: str):
    try:
        print("Video Processing Starts")
        os.makedirs(download_folder, exist_ok=True)
        ydl_opts = {
        # Use a lower-resolution MP4 download to reduce file size and speed up processing
        'format': 'bestvideo[height<=720][ext=mp4]+bestaudio/best[height<=720]/best[height<=720]',
        'merge_output_format': 'mp4',
        'outtmpl': os.path.join(download_folder, '%(title)s.%(ext)s'),  # Save with video title
        'quiet': False,
        }
        with YoutubeDL(ydl_opts) as ydl:
            info = ydl.extract_info(video_url, download=True) #download and get info of video
            filename = ydl.prepare_filename(info) # get the actual path 
            if not os.path.exists(filename): raise FileNotFoundError(f"Downloaded file not found at {filename}")
        
        print(f"✓ Downloaded: {filename}")
        return filename
    except DownloadError as dl_err:
        print(f"yt-dlp download failed: {dl_err}")
        return {"status": "failed", "message": f"Download error: {str(dl_err)}"}
    except Exception as exc:
        print(f"Unexpected error while downloading video: {exc}")
        return {"status": "failed", "message": f"Unexpected error: {str(exc)}"}
#stage2
def speech_to_text(video_path: str,
                   job_dir,
                    checkpoint_path: str = "transcript_checkpoint.json",
                    chunk_length: int = 600):
    model = get_model()
    # audio_path = extract_audio(video_path)
    chunks =video_to_audio_chunks(video_path,
                                  job_dir,
                                   chunk_length=chunk_length)
    
    # resume from checkpoint if a previous run crashed
    all_results, done = [], set()
    if os.path.exists(checkpoint_path):
        with open(checkpoint_path, "r", encoding="utf-8") as f:
            saved = json.load(f)
            all_results = saved.get("segments", [])
            done = set(saved.get("done_chunks", []))

    for chunk_path, offset in chunks:
        if chunk_path in done:
            continue
        print(f"Transcribing {chunk_path} (offset {offset}s)...")
        try:
            result = transcribe_chunk(model, chunk_path, offset)
        except Exception as e:
            print(f"Chunk failed ({e}), retrying once...")
            result = transcribe_chunk(model, chunk_path, offset)

        all_results.extend(result)
        done.add(chunk_path)
        with open(checkpoint_path, "w", encoding="utf-8") as f:
            json.dump({"segments": all_results, "done_chunks": list(done)}, f, indent=2)
        os.remove(chunk_path)

    all_results.sort(key=lambda x: x["start"])
    return all_results
#stage 3
def text_to_viral_content(transcript_with_timestamps, min_minutes: int, max_minutes: int):
    import json
    import re
    from google import genai

    min_seconds = min_minutes * 60
    max_seconds = max_minutes * 60

    prompt = f"""
You are an expert viral Shorts editor with deep knowledge of social media algorithms, audience psychology, and what makes content explode on YouTube Shorts, TikTok, and Instagram Reels.

You will be given a transcript with timestamps in SECONDS. Analyze it and return EXACTLY 5 clips with the highest viral potential.

---

TRANSCRIPT (timestamps are in SECONDS):
{transcript_with_timestamps}

---

CLIP DURATION CONSTRAINTS:
CLIP DURATION CONSTRAINTS:
- Minimum clip length: {min_seconds} seconds
- Maximum clip length: {max_seconds} seconds
- For every clip you return, calculate: clip_duration = clip_end - clip_start
- clip_duration MUST be >= {min_seconds}
- clip_duration MUST be <= {max_seconds}

EXAMPLES OF LOGIC:
- If a clip has a duration of 45 seconds, and your minimum constraint is 0 seconds, this is ACCEPTED because 45 is greater than or equal to 0.
- If a clip has a duration of 15 seconds, and your minimum constraint is 60 seconds, this is REJECTED because 15 is less than 60.

---

VIRAL SCORING CRITERIA:

1. HOOK STRENGTH (25 pts) — Does the first 3 seconds demand attention?
2. EMOTIONAL RESONANCE (20 pts) — Does it trigger a strong feeling?
3. INFORMATION DENSITY (15 pts) — Is it packed with value or insight?
4. SHAREABILITY (15 pts) — Would someone send this to a friend?
5. NARRATIVE COMPLETENESS (15 pts) — Does it stand alone as a story?
6. REWATCH FACTOR (10 pts) — Would someone watch it twice?

---

SELECTION RULES:
- Do NOT overlap clips
- The hook must be inside the clip
- Clips must be self-contained — no mid-sentence starts or ends
- Prefer punchy, complete moments over long rambling segments

---

OUTPUT FORMAT:
Return ONLY a valid JSON array. No markdown. No explanation. No comments.
The first character of your response must be [ and the last must be ]
All values must be numbers (not strings).

[
  {{
    "clip_start": 0.0,
    "clip_end": 95.56,
    "clip_duration": 95.56,
    "score": 94,
    "hook": "If you want to change the world, start off by making your bed.",
    "reason": "Opens with a powerful counter-intuitive hook, builds momentum with actionable advice, and ends on an emotionally resonant note about resilience.",
    "title": "Make Your Bed, Change The World",
    "viral_signals": ["strong hook", "actionable advice", "emotional impact"]
  }}
]"""
    print("AI processing starts")
    api_key = os.getenv("GENAI_API_KEY")
    if not api_key:
        raise HTTPException(status_code=500, detail="Missing GENAI_API_KEY environment variable")
    client = genai.Client(api_key=api_key)
    response = client.models.generate_content(
        model="gemini-2.5-flash",
        contents=prompt
    )
    content = response.text
    print(content)

    if not content:
        raise HTTPException(status_code=502, detail="Empty response from model")

    # Strip markdown fences robustly
    content = re.sub(r'```(?:json)?', '', content).strip().strip('`').strip()

    try:
        parsed = json.loads(content)
    except json.JSONDecodeError as e:
        print("JSON decode error:", e)
        with open("aiscoring_raw_response.txt", "w", encoding="utf-8") as f:
            f.write(response.text)
        raise HTTPException(status_code=502, detail="Invalid JSON from model")
    with open ("aiscoring_raw_response.json","w",encoding='utf-8')as f:
        json.dump(parsed,f,indent=2) 
    return parsed
#stage 4
def get_face_track(clip_path: str) -> list:

    # ── Download models if needed ────────────────────────────────
    face_model_path = "blaze_face_short_range.tflite"
    pose_model_path = "pose_landmarker_lite.task"

    if not os.path.exists(face_model_path):
        print("[MediaPipe] Downloading face model...")
        urllib.request.urlretrieve(
            "https://storage.googleapis.com/mediapipe-models/face_detector/blaze_face_short_range/float16/1/blaze_face_short_range.tflite",
            face_model_path
        )

    if not os.path.exists(pose_model_path):
        print("[MediaPipe] Downloading pose model...")
        urllib.request.urlretrieve(
            "https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task",
            pose_model_path
        )

    # ── Build detectors ──────────────────────────────────────────
    face_detector = vision.FaceDetector.create_from_options(
        vision.FaceDetectorOptions(
            base_options=python.BaseOptions(model_asset_path=face_model_path),
            min_detection_confidence=0.3
        )
    )

    pose_detector = vision.PoseLandmarker.create_from_options(
        vision.PoseLandmarkerOptions(
            base_options=python.BaseOptions(model_asset_path=pose_model_path),
            min_pose_detection_confidence=0.3,
            min_pose_presence_confidence=0.3,
            min_tracking_confidence=0.3
        )
    )

    # ── Scan frames ──────────────────────────────────────────────
    cap     = cv2.VideoCapture(clip_path)
    frame_w = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))

    positions    = []
    last_x       = 0.5
    face_count   = 0
    pose_count   = 0
    frozen_count = 0

    while True:
        ret, frame = cap.read()
        if not ret:
            break

        rgb      = cv2.cvtColor(frame, cv2.COLOR_BGR2RGB)
        mp_image = mp.Image(image_format=mp.ImageFormat.SRGB, data=rgb)
        detected_x = None

        # ── Priority 1: face detector ────────────────────────────
        try:
            face_results = face_detector.detect(mp_image)
            if face_results.detections:
                box        = face_results.detections[0].bounding_box
                detected_x = (box.origin_x + box.width / 2) / frame_w
                detected_x = max(0.0, min(1.0, detected_x))
                face_count += 1
        except Exception as e:
            print(f"[MediaPipe] Face detection error: {e}")

        # ── Priority 2: shoulder midpoint fallback ───────────────
        if detected_x is None:
            try:
                pose_results = pose_detector.detect(mp_image)

                if pose_results.pose_landmarks and pose_results.pose_world_landmarks:
                    lm        = pose_results.pose_landmarks[0]
                    world_lm  = pose_results.pose_world_landmarks[0]

                    left_vis  = world_lm[11].visibility
                    right_vis = world_lm[12].visibility

                    if left_vis > 0.3 and right_vis > 0.3:
                        # both shoulders visible — use midpoint
                        detected_x = (lm[11].x + lm[12].x) / 2
                        pose_count += 1
                    elif left_vis > 0.3:
                        detected_x = lm[11].x
                        pose_count += 1
                    elif right_vis > 0.3:
                        detected_x = lm[12].x
                        pose_count += 1
                 
            except Exception as e:
                print(f"[MediaPipe] Pose detection error: {e}")

        # ── Priority 3: freeze at last known position ────────────
        if detected_x is None:
            frozen_count += 1
            # last_x unchanged — holds previous valid position
        else:
            last_x = detected_x

        positions.append(last_x)

    cap.release()
    face_detector.close()
    pose_detector.close()

    total = len(positions)
    print(f"[MediaPipe] Scanned {total} frames")
    print(f"[MediaPipe] Face: {face_count} | Pose: {pose_count} | Frozen: {frozen_count}")
    return positions
#stage 5
def smooth(positions: list, window: int = 15) -> list:
    """
    Rolling average over N frames.
    Stops the crop window from jittering every frame.
    15 frames at 25fps = 0.6 second smoothing window.
    """
    if not positions:
        return []

    print("Rolling Starts.....")
    arr = np.array(positions)

    # mode='edge' pads with the actual edge values instead of zeros
    # this stops the start/end frames from being pulled toward 0.0
    padded = np.pad(arr, window // 2, mode='edge')
    kernel = np.ones(window) / window
    smoothed = np.convolve(padded, kernel, mode='valid')

    # convolve can return 1 extra element — trim to original length
    return smoothed[:len(positions)].tolist()
#stage6
def smart_crop_clip(
    input_path: str,
    face_positions: list,
    output_path: str,
    target_ratio: str = "9:16"
):
    print("Smart Cropping Start.....")

    # ── get video dimensions ─────────────────────────────────────
    cap   = cv2.VideoCapture(input_path)
    vid_w = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))
    vid_h = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
    fps   = cap.get(cv2.CAP_PROP_FPS)
    total_frames = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
    cap.release()

    print(f"[SmartCrop] Video: {vid_w}x{vid_h} @ {fps}fps | {total_frames} frames")

    # ── crop dimensions ──────────────────────────────────────────
    if target_ratio == "9:16":
        crop_w = int(vid_h * 9 / 16)
        crop_h = vid_h
    elif target_ratio == "1:1":
        crop_w = vid_h
        crop_h = vid_h
    elif target_ratio=="16:9":
        crop_w = int(vid_h * 16 / 9)
        crop_h = vid_h
    elif target_ratio=="4:3":
        crop_w = int(vid_h * 4 / 3)
        crop_h = vid_h

    if crop_w % 2 != 0:
        crop_w -= 1

    # ── build per-frame crop_x expression for ffmpeg ─────────────
    if face_positions and len(face_positions) >= total_frames * 0.5:
        # enough tracking data — use per-frame positions
        avg_x = sum(face_positions) / len(face_positions)
        use_perframe = True
    else:
        # not enough data — fall back to average
        avg_x = 0.5
        use_perframe = False

    avg_x        = sum(face_positions) / len(face_positions) if face_positions else 0.5
    face_pixel_x = int(avg_x * vid_w)
    crop_x       = max(0, min(face_pixel_x - crop_w // 2, vid_w - crop_w))

    print(f"[SmartCrop] Face at {avg_x:.2f} → crop x={crop_x}, w={crop_w}")

    # ── ffmpeg command ───────────────────────────────────────────
    command = [
        'ffmpeg', '-y',
        '-i', input_path,
        '-vf', f'crop={crop_w}:{crop_h}:{crop_x}:0',
        '-c:v', 'libx264',
        '-preset', 'fast',
        '-crf', '28',
        '-c:a', 'aac',
        '-b:a', '128k',
        output_path
    ]

    result = subprocess.run(command, capture_output=True, text=True)

    # only print stderr if something went wrong — not the whole ffmpeg wall
    if result.returncode != 0:
        print(f"[SmartCrop] ffmpeg error:\n{result.stderr}")
        raise RuntimeError("ffmpeg crop failed")

    print(f"[SmartCrop] Saved → {os.path.basename(output_path)}")



    # def get_face_track(clip_path: str) -> list:

