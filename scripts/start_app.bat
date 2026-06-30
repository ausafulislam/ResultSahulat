@echo off
title ResultSahulat Launcher

echo ════════════════════════════════════════
echo   ResultSahulat — Development Launcher
echo ════════════════════════════════════════
echo.

:: ── Step 1: Run database schema ──
echo [1/3] Running database schema...
cd /d "%~dp0..\frontend"
bun run db:schema
if %ERRORLEVEL% NEQ 0 (
  echo [!] Schema step had errors — check DATABASE_URL in .env.local
  pause
)
echo.
echo [2/3] Launching terminals...
echo.

:: ── Step 2: Launch terminals ──
start "Frontend" cmd /k "cd /d "%~dp0..\frontend" && bun dev"
start "Backend" cmd /k "cd /d "%~dp0..\backend" && .venv\Scripts\activate && uvicorn main:app --reload --port 8000"

echo.
echo [3/3] All services started!
echo.
echo   Frontend → http://localhost:3000
echo   Backend  → http://localhost:8000
echo   Admin    → http://localhost:3000/admin
echo.
pause
