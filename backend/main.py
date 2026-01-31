from faster_whisper import WhisperModel
from fastapi import FastAPI, HTTPException
import requests
import uuid
import threading
import os
from pathlib import Path
import uvicorn
from fastapi.middleware.cors import CORSMiddleware

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

model = WhisperModel(
    model_size_or_path="tiny.en",
    device="cpu",
    compute_type="int8",
    cpu_threads=2
)

BASE_DIR = Path(__file__).parent
TEMP_DIR = BASE_DIR / "temp"
TEMP_DIR.mkdir(exist_ok=True)

TASKS = {}  # task_id -> task info


def run_transcribe_task(task_id: str, audio_url: str):
    audio_path = TEMP_DIR / f"{task_id}.mp3"

    try:
        # 下载音频
        TASKS[task_id]["status"] = "downloading"
        TASKS[task_id]["progress"] = 0

        resp = requests.get(audio_url, stream=True, timeout=30)
        resp.raise_for_status()

        with open(audio_path, "wb") as f:
            for chunk in resp.iter_content(8192):
                f.write(chunk)

        # 开始转写
        TASKS[task_id]["status"] = "transcribing"
        TASKS[task_id]["progress"] = 40

        segments, _ = model.transcribe(
            str(audio_path),
            language="en",
            beam_size=3,
            word_timestamps=True
        )

        segments = list(segments)
        total = max(len(segments), 1)

        result = []

        for idx, seg in enumerate(segments, 1):
            words = []
            if seg.words:
                words = [
                    {
                        "word": w.word.strip(),
                        "start": round(w.start, 2),
                        "end": round(w.end, 2)
                    }
                    for w in seg.words
                ]

            result.append({
                "id": idx,
                "start": round(seg.start, 2),
                "end": round(seg.end, 2),
                "text": seg.text.strip(),
                "words": words
            })

            # 推进进度
            TASKS[task_id]["progress"] = 80 + int(idx / total * 20)

        # 完成
        TASKS[task_id]["status"] = "completed"
        TASKS[task_id]["progress"] = 100
        TASKS[task_id]["result"] = result

    except Exception as e:
        TASKS[task_id]["status"] = "failed"
        TASKS[task_id]["error"] = str(e)

    finally:
        if audio_path.exists():
            os.remove(audio_path)


@app.post("/transcribe")
def create_task(audio_url: str):
    task_id = str(uuid.uuid4())

    TASKS[task_id] = {
        "task_id": task_id,
        "status": "pending",
        "progress": 0,
        "result": None,
        "error": None
    }

    threading.Thread(
        target=run_transcribe_task,
        args=(task_id, audio_url),
        daemon=True
    ).start()

    return {
        "code": 200,
        "msg": "任务已创建",
        "task_id": task_id
    }

@app.get("/progress/{task_id}")
def query_progress(task_id: str):
    if task_id not in TASKS:
        raise HTTPException(404, "任务不存在")

    return {
        "code": 200,
        "data": TASKS[task_id]
    }


if __name__ == "__main__":
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
