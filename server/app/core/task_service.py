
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
import os
from ultralytics import YOLO
from celery.signals import worker_process_init

_model = None


yolo_model = None

@worker_process_init.connect
def load_model(**kwargs):
    global yolo_model
    print("Worker starting — loading YOLO model once")
    yolo_model = YOLO("yolo11n.pt")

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

def parse_aspect_ratio(frame_size: str) -> tuple[int, int]:
    # frame_size format: "9:16", "1:1", "4:5", "16:9"
    try:
        w_ratio, h_ratio = map(int, frame_size.split(":"))
        return w_ratio, h_ratio
    except Exception:
        return 9, 16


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
    output_path: str,
    video_file,
    frame_size: str
):
    print(input_path, output_path, video_file, frame_size)

    # ---------- CONFIGURATION ----------
    SMOOTHNESS = 0.05
    MOTION_THRESHOLD = 0.002
    w_ratio, h_ratio = parse_aspect_ratio(frame_size)

    BASE_HEIGHT = 1920
    TARGET_H = BASE_HEIGHT
    TARGET_W = int(BASE_HEIGHT * w_ratio / h_ratio)
    print(TARGET_H)
    print(TARGET_W)

    # Create a temporary file for the cropped video (no audio)
    temp_dir = os.path.dirname(output_path) or "."
    temp_cropped = os.path.join(temp_dir, "temp_cropped_no_audio.mp4")

    # ---------- LOAD YOLO ----------
    model =yolo_model

    # ---------- OPEN VIDEO ----------
    cap = cv2.VideoCapture(video_file)
    fps = int(cap.get(cv2.CAP_PROP_FPS))
    orig_h = int(cap.get(cv2.CAP_PROP_FRAME_HEIGHT))
    orig_w = int(cap.get(cv2.CAP_PROP_FRAME_WIDTH))

    # Writer for cropped video (no audio) — writes to temp_cropped, NOT input_path
    out = cv2.VideoWriter(
        temp_cropped,
        cv2.VideoWriter_fourcc(*'mp4v'),
        fps, (TARGET_W, TARGET_H)
    )

    prev_gray = None
    smooth_crop_x = None
    frame_count = 0
    results = None
    target_cx = None

    while cap.isOpened():
        ret, frame = cap.read()
        if not ret:
            break

        frame_count += 1
        if frame_count % 10 == 0:
            print(f"   Processing frame {frame_count}...")

        if frame_count % 3 == 0:
            results = model.track(frame, persist=True, verbose=False)

        gray = cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY)
        gray = cv2.GaussianBlur(gray, (5, 5), 0)

        h, w = frame.shape[:2]
        crop_w = int(h * w_ratio / h_ratio)
        crop_w = min(crop_w, w)
        target_cx = None

        if results and results[0].boxes is not None:
            boxes = results[0].boxes
            xyxy = boxes.xyxy.cpu().numpy()
            classes = boxes.cls.cpu().numpy().astype(int)
            confs = boxes.conf.cpu().numpy()

            boxes_data = []
            for i in range(len(xyxy)):
                x1, y1, x2, y2 = xyxy[i].astype(int)
                cls = classes[i]
                motion_score = 0
                if prev_gray is not None:
                    roi_prev = prev_gray[y1:y2, x1:x2]
                    roi_curr = gray[y1:y2, x1:x2]
                    if roi_prev.shape == roi_curr.shape and roi_prev.size > 0:
                        diff = cv2.absdiff(roi_prev, roi_curr)
                        _, thresh = cv2.threshold(diff, 25, 255, cv2.THRESH_BINARY)
                        motion_score = np.sum(thresh) / (255 * roi_curr.shape[0] * roi_curr.shape[1] + 1e-5)

                boxes_data.append({
                    "box": (x1, y1, x2, y2),
                    "motion": motion_score,
                    "conf": confs[i],
                    "cls": cls,
                    "area": (x2 - x1) * (y2 - y1)
                })

            persons = [b for b in boxes_data if b["cls"] == 0]
            if persons:
                persons.sort(key=lambda b: b["motion"], reverse=True)
                best = persons[0]
                if best["motion"] < MOTION_THRESHOLD:
                    persons.sort(key=lambda b: b["area"], reverse=True)
                    best = persons[0]
                x1, y1, x2, y2 = best["box"]
                target_cx = int((x1 + x2) / 2)

            if target_cx is None and boxes_data:
                boxes_data.sort(key=lambda b: b["area"], reverse=True)
                main_obj = boxes_data[0]
                x1, y1, x2, y2 = main_obj["box"]
                target_cx = int((x1 + x2) / 2)

        if target_cx is None:
            target_cx = w // 2

        half_crop = crop_w // 2
        target_cx = max(half_crop, min(target_cx, w - half_crop))

        if smooth_crop_x is None:
            smooth_crop_x = target_cx

        smooth_crop_x = smooth_crop_x * (1 - SMOOTHNESS) + target_cx * SMOOTHNESS
        crop_x = int(smooth_crop_x - half_crop)
        crop_x = max(0, min(crop_x, w - crop_w))

        cropped_frame = frame[:, crop_x:crop_x + crop_w]   # plain frame, no boxes burned in
        final_frame = cv2.resize(cropped_frame, (TARGET_W, TARGET_H))
        out.write(final_frame)

        prev_gray = gray.copy()

    cap.release()
    out.release()
    cv2.destroyAllWindows()
    print("✅ Video cropping complete.")

    # ---------- MERGE ORIGINAL AUDIO ----------
    print("🔊 Merging original audio with the cropped video...")
    try:
        cmd = [
            'ffmpeg', '-y',
            '-i', temp_cropped,      # cropped video (no audio)
            '-i', video_file,        # original video (source of audio)
            '-c:v', 'copy',
            '-c:a', 'aac',
            '-map', '0:v:0',
            '-map', '1:a:0',
            '-shortest',
            output_path
        ]
        subprocess.run(cmd, capture_output=True, check=True)

        if os.path.exists(temp_cropped):
            os.remove(temp_cropped)
        print(f"🎬 Done! Final video saved as: {output_path}")

    except subprocess.CalledProcessError as e:
        print(f"❌ FFmpeg failed: {e.stderr.decode()}")
        return temp_cropped