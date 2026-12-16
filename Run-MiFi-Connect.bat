@echo off
setlocal
title MiFi Connect Launcher
cd /d "%~dp0"

echo ==========================================
echo   MiFi Connect
echo ==========================================
echo.

where node >nul 2>nul
if errorlevel 1 (
  echo [ERROR] Node.js was not found on PATH.
  echo Install Node.js 20+ from https://nodejs.org then try again.
  echo.
  pause
  exit /b 1
)

where npm >nul 2>nul
if errorlevel 1 (
  echo [ERROR] npm was not found on PATH.
  echo Reinstall Node.js from https://nodejs.org then try again.
  echo.
  pause
  exit /b 1
)

if not exist "node_modules\" (
  echo [INFO] First run detected. Installing dependencies...
  echo This may take a few minutes.
  echo.
  call npm install
  if errorlevel 1 (
    echo.
    echo [ERROR] Dependency installation failed.
    pause
    exit /b 1
  )
  echo.
)

echo [INFO] Starting MiFi Connect...
echo Close this window to stop the app.
echo.
call npm run dev

if errorlevel 1 (
  echo.
  echo [ERROR] MiFi Connect exited with an error.
  pause
  exit /b 1
)

endlocal
