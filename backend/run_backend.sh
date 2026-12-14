#!/bin/bash
# Always-on persistent runner script for ScoutAI FastAPI Backend

DIR="$( cd "$( dirname "${BASH_SOURCE[0]}" )" >/dev/null 2>&1 && pwd )"
cd "$DIR"

echo "================================================="
echo "Starting ScoutAI Backend in Auto-Restart Loop"
echo "================================================="

# Detect virtual environment python or system python
if [ -f "venv/bin/uvicorn" ]; then
    UVICORN_BIN="venv/bin/uvicorn"
elif command -v uvicorn &> /dev/null; then
    UVICORN_BIN="uvicorn"
else
    UVICORN_BIN="python3 -m uvicorn"
fi

while true; do
    echo "[$(date '+%Y-%m-%d %H:%M:%S')] Starting Uvicorn backend server on http://localhost:8000..."
    $UVICORN_BIN main:app --host 0.0.0.0 --port 8000 --reload
    EXIT_CODE=$?
    echo "[$(date '+%Y-%m-%d %H:%M:%S')] Server exited with code $EXIT_CODE."
    echo "Restarting in 2 seconds... (Press Ctrl+C to stop)"
    sleep 2
done
