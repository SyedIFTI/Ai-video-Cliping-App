"""
Pipeline Stage Timer
====================
Apne video processing pipeline ke har stage ka time measure karne ke liye.
 
USAGE:
  1. Decorator  → functions ke upar @timer("stage name") lagao
  2. Context Manager → with timer_ctx("stage name"): block ke andar code likhao
  3. Manual     → start/stop apne aap control karo
 
Ek session khatam hone par summary_report() call karo full breakdown ke liye.
"""
 
import time
import functools
from contextlib import contextmanager
from typing import Optional
 
# ── Internal store ─────────────────────────────────────────────────────────────
_timings: list[dict] = []   # har stage ka record yahan save hoga
 
 
# ── Helper: formatted print ────────────────────────────────────────────────────
def _fmt(seconds: float) -> str:
    """Seconds ko human-readable string mein convert karo."""
    if seconds < 60:
        return f"{seconds:.2f}s"
    m, s = divmod(seconds, 60)
    return f"{int(m)}m {s:.1f}s"
 
 
def _log(stage: str, elapsed: float, status: str = "ok", extra: str = ""):
    icon = {"ok": "✓", "error": "✗", "warn": "⚠"}.get(status, "•")
    extra_str = f"  ({extra})" if extra else ""
    print(f"  {icon}  {stage:<30} {_fmt(elapsed):>8}{extra_str}")
    _timings.append({"stage": stage, "elapsed": elapsed, "status": status})
 
 
# ── 1. Decorator ───────────────────────────────────────────────────────────────
def timer(stage_name: Optional[str] = None):
    """
    Function decorator — stage ka time automatically measure karta hai.
 
    Usage:
        @timer("yt-dlp download")
        def download_video(url):
            ...
 
        @timer()   # function name hi stage name banega
        def generate_transcript(path):
            ...
    """
    def decorator(func):
        name = stage_name or func.__name__
 
        @functools.wraps(func)
        def wrapper(*args, **kwargs):
            print(f"\n▶ Starting: {name}")
            t0 = time.perf_counter()
            try:
                result = func(*args, **kwargs)
                elapsed = time.perf_counter() - t0
                _log(name, elapsed)
                return result
            except Exception as e:
                elapsed = time.perf_counter() - t0
                _log(name, elapsed, status="error", extra=str(e))
                raise  # original exception dobara raise karo
 
        return wrapper
    return decorator
 
 
# ── 2. Context Manager ─────────────────────────────────────────────────────────
@contextmanager
def timer_ctx(stage_name: str):
    """
    Context manager — with block ke andar koi bhi code measure karo.
 
    Usage:
        with timer_ctx("FFmpeg smart crop"):
            run_ffmpeg(clip)
    """
    print(f"\n▶ Starting: {stage_name}")
    t0 = time.perf_counter()
    try:
        yield
        elapsed = time.perf_counter() - t0
        _log(stage_name, elapsed)
    except Exception as e:
        elapsed = time.perf_counter() - t0
        _log(stage_name, elapsed, status="error", extra=str(e))
        raise
 
 
# ── 3. Manual start/stop ───────────────────────────────────────────────────────
class StageTimer:
    """
    Manual timer — jab start aur stop alag jagah ho.
 
    Usage:
        t = StageTimer("Cloudinary upload")
        t.start()
        upload_to_cloudinary(video_path)
        t.stop()
    """
    def __init__(self, stage_name: str):
        self.stage_name = stage_name
        self._t0: Optional[float] = None
 
    def start(self):
        print(f"\n▶ Starting: {self.stage_name}")
        self._t0 = time.perf_counter()
 
    def stop(self, status: str = "ok", extra: str = ""):
        if self._t0 is None:
            raise RuntimeError(f"StageTimer '{self.stage_name}' — pehle .start() call karo")
        elapsed = time.perf_counter() - self._t0
        _log(self.stage_name, elapsed, status=status, extra=extra)
        self._t0 = None
        return elapsed
 
 
# ── 4. Summary Report ──────────────────────────────────────────────────────────
def summary_report():
    """
    Saare stages ki summary ek saath print karo.
    Pipeline ke end mein call karo. 
    """
    if not _timings:
        print("\n(Koi timing data nahi mila)")
        return
 
    total = sum(t["elapsed"] for t in _timings)
    print("\n" + "═" * 52)
    print("  PIPELINE TIMING REPORT")
    print("═" * 52)
    for t in _timings:
        pct = (t["elapsed"] / total * 100) if total > 0 else 0
        bar_len = int(pct / 4)               # max 25 chars bar
        bar = "█" * bar_len + "░" * (25 - bar_len)
        icon = "✗" if t["status"] == "error" else " "
        print(f"  {icon} {t['stage']:<28} {_fmt(t['elapsed']):>7}  {pct:5.1f}%  {bar}")
    print("─" * 52)
    print(f"  {'TOTAL':<28} {_fmt(total):>7}")
    print("═" * 52)
 
    # Slowest stage warn karo
    slowest = max(_timings, key=lambda x: x["elapsed"])
    pct = slowest["elapsed"] / total * 100
    print(f"\n  ⚠  Slowest stage: '{slowest['stage']}' ({pct:.0f}% of total time)")
    print(f"     Isko optimize karo sabse pehle!\n")
 
 
def reset_timings():
    """Naya run shuru karne se pehle purani timings clear karo."""
    _timings.clear()