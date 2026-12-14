"""
ScoutAI — Persistent Backend Runner
Runs FastAPI Uvicorn server in an infinite auto-restart loop
"""
import sys
import time
import subprocess
from pathlib import Path

backend_dir = Path(__file__).resolve().parent

# Check for venv python executable or fallback to system python
venv_python = backend_dir / "venv" / "bin" / "python3"
python_bin = str(venv_python) if venv_python.exists() else sys.executable


def run_forever():
    print("=" * 55)
    print("Starting ScoutAI Backend in Persistent Auto-Restart Loop")
    print(f"Python environment: {python_bin}")
    print("=" * 55)

    while True:
        timestamp = time.strftime("%Y-%m-%d %H:%M:%S")
        print(f"[{timestamp}] Starting Uvicorn server on http://localhost:8000 ...")

        try:
            process = subprocess.run(
                [python_bin, "-m", "uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000", "--reload"],
                cwd=str(backend_dir),
            )
            print(f"[{time.strftime('%Y-%m-%d %H:%M:%S')}] Server process exited with code {process.returncode}.")
        except KeyboardInterrupt:
            print("\nReceived stop signal. Shutting down backend loop.")
            break
        except Exception as e:
            print(f"[{time.strftime('%Y-%m-%d %H:%M:%S')}] Exception encountered: {e}")

        print("Restarting in 2 seconds... (Press Ctrl+C to stop)\n")
        time.sleep(2)


if __name__ == "__main__":
    run_forever()
