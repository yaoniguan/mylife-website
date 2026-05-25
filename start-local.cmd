@echo off
setlocal

set "SCRIPT_DIR=%~dp0"
set "LOG_DIR=%SCRIPT_DIR%logs"
set "LOG_FILE=%LOG_DIR%\start-local.log"

if not exist "%LOG_DIR%" mkdir "%LOG_DIR%"

echo ==== start-local %date% %time% ==== > "%LOG_FILE%"
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%SCRIPT_DIR%scripts\start-local.ps1" >> "%LOG_FILE%" 2>&1

if errorlevel 1 (
  echo.
  echo [ERROR] start-local failed. Check output above.
  start notepad "%LOG_FILE%"
  pause
  exit /b 1
)

echo.
echo [OK] start-local finished.
start notepad "%LOG_FILE%"
pause
exit /b 0
