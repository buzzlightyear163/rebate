@echo off
setlocal
cd /d "%~dp0"
where npm >nul 2>nul
if errorlevel 1 (
  echo Node.js saknas. Installera fran https://nodejs.org och kor igen.
  pause
  exit /b 1
)
if not exist node_modules (
  echo Installerar dependencies...
  call npm install
  if errorlevel 1 (
    echo npm install misslyckades.
    pause
    exit /b 1
  )
)
echo Startar dev-servern pa http://localhost:5173 ...
call npm run dev
pause
