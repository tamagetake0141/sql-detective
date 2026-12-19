@echo off
cd /d "%~dp0"
where node >nul 2>&1 || (echo Please install Node.js 22 LTS or newer first. & pause & exit /b 1)
if not exist vendor\sql-wasm.js goto setup
if not exist vendor\sql-wasm.wasm goto setup
goto start
:setup
call npm install --ignore-scripts --no-audit --no-fund
if errorlevel 1 goto error
call npm run setup
if errorlevel 1 goto error
:start
start "" http://127.0.0.1:8080/
call npm start
pause
exit /b
:error
echo Setup failed. Check your internet connection and README.md.
pause
exit /b 1
