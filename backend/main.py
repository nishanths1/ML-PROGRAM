from fastapi import FastAPI, Header
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import subprocess
import tempfile
import os
import json

app = FastAPI(title="Python Code Runner API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Models ────────────────────────────────────────────────────────────────────

class CodeExecutionRequest(BaseModel):
    code: str

class CodeExecutionResponse(BaseModel):
    stdout: str
    stderr: str
    images: list[str]
    success: bool

class AIFixRequest(BaseModel):
    code: str
    error: str
    model: str = "gemini-1.5-flash"   # default: highest free-tier quota

class AIFixResponse(BaseModel):
    fixed_code: str
    explanation: str
    changes: list[str]
    success: bool
    used_model: str = ""
    error_message: str = ""

# ── Matplotlib patch ──────────────────────────────────────────────────────────

MATPLOTLIB_PATCH = """
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
import io, base64, json, atexit

_generated_plots = []
_original_show = plt.show

def _custom_show(*args, **kwargs):
    buf = io.BytesIO()
    plt.savefig(buf, format='png', bbox_inches='tight', dpi=120)
    buf.seek(0)
    _generated_plots.append(base64.b64encode(buf.read()).decode('utf-8'))
    plt.clf()

plt.show = _custom_show

def _save_plots():
    with open('__plots__.json', 'w') as f:
        json.dump(_generated_plots, f)

atexit.register(_save_plots)
"""

# ── /execute ──────────────────────────────────────────────────────────────────

@app.post("/execute", response_model=CodeExecutionResponse)
async def execute_code(req: CodeExecutionRequest):
    patched_code = MATPLOTLIB_PATCH + "\n" + req.code

    with tempfile.TemporaryDirectory() as tmp:
        script = os.path.join(tmp, "script.py")
        with open(script, "w", encoding="utf-8") as f:
            f.write(patched_code)

        try:
            result = subprocess.run(
                ["python", script],
                capture_output=True,
                text=True,
                timeout=10,
                cwd=tmp,
            )

            images = []
            plots_file = os.path.join(tmp, "__plots__.json")
            if os.path.exists(plots_file):
                with open(plots_file) as pf:
                    try:
                        images = json.load(pf)
                    except Exception:
                        pass

            return CodeExecutionResponse(
                stdout=result.stdout,
                stderr=result.stderr,
                images=images,
                success=result.returncode == 0,
            )

        except subprocess.TimeoutExpired:
            return CodeExecutionResponse(
                stdout="",
                stderr="⏰ Execution timed out (limit: 10 seconds).\nCheck for infinite loops or heavy computations.",
                images=[],
                success=False,
            )

# ── /ai-fix ───────────────────────────────────────────────────────────────────

AI_PROMPT_TEMPLATE = """You are an expert Python debugger. A user ran the following Python code and got an error.

## Original Code
```python
{code}
```

## Error Message
```
{error}
```

Your task:
1. Diagnose the root cause of the error.
2. Provide a **complete, corrected version** of the code that fixes the error.
3. List the specific changes you made (as a JSON array of short strings).
4. Write a clear explanation of what went wrong and how you fixed it.

Respond with ONLY valid JSON in this exact format (no markdown, no extra text):
{{
  "fixed_code": "<the complete corrected python code>",
  "explanation": "<friendly explanation of the bug and fix, 2-4 sentences>",
  "changes": ["<change 1>", "<change 2>"]
}}"""

# Priority order when the requested model is quota-exhausted
FALLBACK_CHAIN = [
    "gemini-1.5-flash",
    "gemini-2.0-flash",
    "gemini-1.5-flash-8b",
    "gemini-1.5-pro",
]

def _is_quota_error(msg: str) -> bool:
    return any(k in msg for k in ["429", "quota", "RESOURCE_EXHAUSTED", "rate limit"])

def _is_key_error(msg: str) -> bool:
    return any(k in msg for k in ["API_KEY_INVALID", "API key not valid", "400"])

@app.post("/ai-fix", response_model=AIFixResponse)
async def ai_fix(req: AIFixRequest, x_api_key: str = Header(default="")):
    api_key = x_api_key.strip()
    if not api_key:
        return AIFixResponse(
            fixed_code="", explanation="", changes=[], success=False, used_model="",
            error_message="No Gemini API key provided. Please add your key in Settings (⚙️).",
        )

    try:
        import google.generativeai as genai
        genai.configure(api_key=api_key)
    except Exception as e:
        return AIFixResponse(
            fixed_code="", explanation="", changes=[], success=False, used_model="",
            error_message=f"Failed to initialise Gemini SDK: {e}",
        )

    # Build fallback chain: user's chosen model first, then the defaults
    chain = [req.model] + [m for m in FALLBACK_CHAIN if m != req.model]
    prompt = AI_PROMPT_TEMPLATE.format(code=req.code, error=req.error)
    last_error = "All models failed."

    for model_name in chain:
        try:
            model = genai.GenerativeModel(model_name)
            response = model.generate_content(prompt)
            raw = response.text.strip()

            # Strip markdown fences if the model added them anyway
            if raw.startswith("```"):
                parts = raw.split("```", 2)
                raw = parts[1] if len(parts) > 1 else raw
                if raw.startswith("json"):
                    raw = raw[4:]
                raw = raw.rsplit("```", 1)[0].strip()

            data = json.loads(raw)
            return AIFixResponse(
                fixed_code=data.get("fixed_code", ""),
                explanation=data.get("explanation", ""),
                changes=data.get("changes", []),
                success=True,
                used_model=model_name,
            )

        except json.JSONDecodeError as e:
            last_error = f"AI returned an unexpected format. Try again. ({e})"
            break  # parsing error won't be fixed by another model

        except Exception as e:
            err_str = str(e)

            if _is_key_error(err_str):
                last_error = "❌ Invalid API key. Please check your key in Settings (⚙️)."
                break

            if _is_quota_error(err_str):
                next_models = chain[chain.index(model_name) + 1:]
                if next_models:
                    last_error = f"⚠️ Quota exceeded for {model_name}. Trying {next_models[0]}…"
                    continue   # try next model
                else:
                    last_error = (
                        f"⚠️ Quota exceeded on all models.\n"
                        "Free-tier limits reset every minute. Wait ~60 s and retry,\n"
                        "or upgrade your Google AI Studio plan."
                    )
                    break

            last_error = f"Gemini error ({model_name}): {err_str[:400]}"
            break

    return AIFixResponse(
        fixed_code="", explanation="", changes=[], success=False,
        used_model="", error_message=last_error,
    )


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
