@echo off
setlocal

set "SCRIPT_DIR=%~dp0"
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%SCRIPT_DIR%scripts\stop-local.ps1"

if errorlevel 1 (
  echo.
  echo [ERROR] stop-local failed. Check output above.
  pause
  exit /b 1
)

echo.
echo [OK] stop-local finished.
pause
exit /b 0
