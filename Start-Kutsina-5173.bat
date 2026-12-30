@echo off
setlocal EnableExtensions
title Kutsina v2 Dev Server (http://localhost:5173)
cd /d "%~dp0"

set "PORT=5173"
set "URL=http://localhost:%PORT%/"
set "TMPDIR=%~dp0.vite-tmp"

echo ========================================================
echo   Kutsina v2 - Local Dev Server (Port %PORT%)
echo   Press Ctrl+C or close THIS window to stop.
echo ========================================================
echo.

where node >nul 2>&1
if errorlevel 1 (
  echo ERROR: Node.js is not installed or not in PATH.
  pause
  exit /b 1
)

if not exist "node_modules\vite\bin\vite.js" (
  echo [1/2] Installing dependencies...
  call npm install
  if errorlevel 1 (
    echo.
    echo ERROR: npm install failed. Check Node.js / internet and try again.
    pause
    exit /b 1
  )
)

rem Clear any previous listener on port 5173 once
for /f "tokens=5" %%P in ('netstat -ano 2^>nul ^| findstr /R /C:":%PORT% .*LISTENING"') do (
  if not "%%P"=="0" (
    echo [1/2] Clearing previous server on port %PORT% [PID %%P]...
    taskkill /PID %%P /T /F >nul 2>&1
  )
)

if not exist "%TMPDIR%" mkdir "%TMPDIR%" >nul 2>&1
set "TEMP=%TMPDIR%"
set "TMP=%TMPDIR%"

echo [2/2] Starting Vite directly (fast mode)...
echo       Open %URL% once ready (or it will open automatically).
echo.

rem Open browser ONCE after a short 3s delay (no looping poller processes)
start "" cmd /c "timeout /t 3 /nobreak >nul & start "" %URL%"

node "node_modules\vite\bin\vite.js" --port %PORT% --strictPort --host
set "VITE_EXIT=%errorlevel%"

echo.
echo [!] Kutsina dev server stopped [exit code %VITE_EXIT%].
if exist "%TMPDIR%" rmdir /s /q "%TMPDIR%" >nul 2>&1
endlocal
pause
exit /b 0
