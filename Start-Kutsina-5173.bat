@echo off
title Kutsina Dev Server (http://localhost:5173)
cd /d "%~dp0"

echo ========================================================
echo   Kutsina - Local Dev Server (Port 5173)
echo   Close THIS window to stop the server.
echo ========================================================
echo.

if not exist "node_modules\" (
  echo [1/2] Installing dependencies...
  call npm install
  if errorlevel 1 (
    echo.
    echo ERROR: npm install failed. Check Node.js / internet and try again.
    pause
    exit /b 1
  )
)

echo [2/2] Starting Vite on http://localhost:5173 ...
echo Opening browser in 2 seconds...
start "" cmd /c "timeout /t 2 /nobreak >nul & start http://localhost:5173/"

call npm run dev -- --port 5173 --strictPort

echo.
echo Server stopped.
pause
