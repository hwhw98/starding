import subprocess
import tempfile
import os
import uuid
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

app = FastAPI()

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["POST"],
    allow_headers=["*"],
)

TIMEOUT_SEC = 5
MAX_CODE_LEN = 10_000

LANG_CONFIG = {
    "c": {
        "ext": ".c",
        "compile": ["gcc", "-o", "{out}", "{src}", "-lm"],
        "run": ["{out}"],
    },
    "java": {
        "ext": ".java",
        "file": "Main.java",
        "compile": ["javac", "{src}"],
        "run": ["java", "-cp", "{dir}", "Main"],
    },
    "python": {
        "ext": ".py",
        "compile": None,
        "run": ["python3", "{src}"],
    },
}


class RunRequest(BaseModel):
    language: str
    code: str
    stdin: str = ""


@app.post("/run")
def run_code(req: RunRequest):
    lang = req.language.lower()
    if lang not in LANG_CONFIG:
        return {"stdout": "", "stderr": f"지원하지 않는 언어: {lang}"}

    if len(req.code) > MAX_CODE_LEN:
        return {"stdout": "", "stderr": "코드가 너무 깁니다 (최대 10,000자)"}

    cfg = LANG_CONFIG[lang]
    work_dir = tempfile.mkdtemp(prefix="run_")

    try:
        src_name = cfg.get("file", f"code{cfg['ext']}")
        src_path = os.path.join(work_dir, src_name)
        out_path = os.path.join(work_dir, "code_out")

        with open(src_path, "w") as f:
            f.write(req.code)

        if cfg["compile"]:
            compile_cmd = [
                c.replace("{src}", src_path)
                 .replace("{out}", out_path)
                 .replace("{dir}", work_dir)
                for c in cfg["compile"]
            ]
            result = subprocess.run(
                compile_cmd,
                capture_output=True, text=True,
                timeout=TIMEOUT_SEC, cwd=work_dir,
            )
            if result.returncode != 0:
                return {"stdout": "", "stderr": result.stderr[:2000]}

        run_cmd = [
            c.replace("{src}", src_path)
             .replace("{out}", out_path)
             .replace("{dir}", work_dir)
            for c in cfg["run"]
        ]
        result = subprocess.run(
            run_cmd,
            input=req.stdin,
            capture_output=True, text=True,
            timeout=TIMEOUT_SEC, cwd=work_dir,
        )
        return {
            "stdout": result.stdout[:5000],
            "stderr": result.stderr[:2000],
        }

    except subprocess.TimeoutExpired:
        return {"stdout": "", "stderr": "시간 초과 (5초)"}
    except Exception as e:
        return {"stdout": "", "stderr": str(e)[:500]}
    finally:
        subprocess.run(["rm", "-rf", work_dir], capture_output=True)


@app.get("/health")
def health():
    return {"status": "ok"}
