@echo off
setlocal EnableDelayedExpansion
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

set NEED_INSTALL=0
if not exist "node_modules\" set NEED_INSTALL=1
if exist "node_modules\" if not exist "node_modules\.bin\vite.cmd" set NEED_INSTALL=1
if exist "node_modules\" if not exist "node_modules\electron\package.json" set NEED_INSTALL=1

if "%NEED_INSTALL%"=="1" (
  if exist "node_modules\" (
    echo [INFO] Detected an incomplete dependency install. Cleaning up...
    call npx --yes rimraf node_modules 2>nul
    if exist "node_modules\" rmdir /s /q node_modules
  )
  echo [INFO] Installing dependencies (first run or repair)...
  echo This may take a few minutes.
  echo.
  call npm install --no-audit --no-fund
  if errorlevel 1 (
    echo.
    echo [ERROR] Dependency installation failed.
    echo.
    echo Tips:
    echo  - Close other terminals/editors that may be running npm in this folder.
    echo  - If this folder is in OneDrive, pause OneDrive sync or copy the folder to a local path (e.g. C:\Dev\Mifi-functions) and run again.
    echo  - Then double-click this file again.
    echo.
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
