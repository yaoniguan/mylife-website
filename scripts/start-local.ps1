$ErrorActionPreference = "Stop"

function Write-Step($message) {
  Write-Host ""
  Write-Host "==> $message" -ForegroundColor Cyan
}

function Test-PortOpen($port) {
  try {
    $result = Test-NetConnection -ComputerName "localhost" -Port $port -WarningAction SilentlyContinue
    return [bool]$result.TcpTestSucceeded
  } catch {
    return $false
  }
}

function Wait-Port($port, $seconds = 20) {
  for ($i = 0; $i -lt $seconds; $i++) {
    if (Test-PortOpen $port) { return $true }
    Start-Sleep -Seconds 1
  }
  return $false
}

$repoRoot = Split-Path -Parent $PSScriptRoot
$backendDir = Join-Path $repoRoot "backend"
$nodeDir = "C:\Program Files\nodejs"
$npmBinDir = Join-Path $env:APPDATA "npm"
$pnpmCmd = Join-Path $npmBinDir "pnpm.cmd"

$mysqlExe = "D:\MySQL\install\MySQL Server 8.0\bin\mysqld.exe"
$mysqlIni = "D:\MySQL\data\MySQL Server 8.0\my.ini"

Write-Step "Checking dependencies"
if (!(Test-Path $nodeDir)) { throw "Node.js not found: $nodeDir" }
if (!(Test-Path $pnpmCmd)) { throw "pnpm not found: $pnpmCmd" }
if (!(Test-Path $mysqlExe)) { throw "mysqld.exe not found: $mysqlExe" }
if (!(Test-Path $mysqlIni)) { throw "MySQL config not found: $mysqlIni" }

$env:Path = "$nodeDir;$npmBinDir;$env:Path"

Write-Step "Checking MySQL (3306)"
if (Test-PortOpen 3306) {
  Write-Host "MySQL is already running." -ForegroundColor Green
} else {
  Write-Host "MySQL is not running, starting..." -ForegroundColor Yellow
  Start-Process -FilePath $mysqlExe -ArgumentList "--defaults-file=`"$mysqlIni`"" -WindowStyle Hidden
  Start-Sleep -Seconds 2
  if (!(Test-PortOpen 3306)) {
    throw "MySQL failed to start. Check my.ini and data directory permissions."
  }
  Write-Host "MySQL started." -ForegroundColor Green
}

Write-Step "Starting backend (4000)"
if (Test-PortOpen 4000) {
  Write-Host "Backend is already running." -ForegroundColor Green
} else {
  Start-Process -FilePath "powershell.exe" -ArgumentList @(
    "-NoExit",
    "-NoProfile",
    "-ExecutionPolicy", "Bypass",
    "-Command",
    "cd `"$backendDir`"; `$env:Path=`"$nodeDir;$npmBinDir;`$env:Path`"; & `"$pnpmCmd`" dev"
  )
  if (Wait-Port 4000 20) {
    Write-Host "Backend started." -ForegroundColor Green
  } else {
    Write-Host "Backend failed to open 4000 in 20s. Check the backend terminal window." -ForegroundColor Yellow
  }
}

Write-Step "Starting frontend (5173)"
if (Test-PortOpen 5173) {
  Write-Host "Frontend is already running." -ForegroundColor Green
} else {
  Start-Process -FilePath "powershell.exe" -ArgumentList @(
    "-NoExit",
    "-NoProfile",
    "-ExecutionPolicy", "Bypass",
    "-Command",
    "cd `"$repoRoot`"; `$env:Path=`"$nodeDir;$npmBinDir;`$env:Path`"; & `"$pnpmCmd`" dev:frontend"
  )
  if (Wait-Port 5173 20) {
    Write-Host "Frontend started." -ForegroundColor Green
  } else {
    Write-Host "Frontend failed to open 5173 in 20s. Check the frontend terminal window." -ForegroundColor Yellow
  }
}

Write-Step "Done"
Write-Host "Frontend: http://localhost:5173" -ForegroundColor Green
Write-Host "Admin:    http://localhost:5173/admin/login" -ForegroundColor Green
Write-Host "Health:   http://localhost:4000/api/health" -ForegroundColor Green
