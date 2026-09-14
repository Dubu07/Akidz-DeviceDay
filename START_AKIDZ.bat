@echo off
setlocal
cd /d "%~dp0"

where node >nul 2>nul
if errorlevel 1 (
  echo Node.js was not found.
  echo Install Node.js 22.13 or later, then run this file again.
  pause
  exit /b 1
)

echo Starting Akidz Device Day...
echo Your browser will open at http://localhost:4173
echo.
start "Akidz Device Day Server" cmd /k node server.mjs
timeout /t 2 /nobreak >nul
start "" "http://localhost:4173"
