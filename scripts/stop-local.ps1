$ErrorActionPreference = "SilentlyContinue"

function Write-Step($message) {
  Write-Host ""
  Write-Host "==> $message" -ForegroundColor Cyan
}

function Stop-NodeByPort($port) {
  $connections = Get-NetTCPConnection -LocalPort $port -State Listen -ErrorAction SilentlyContinue
  if (!$connections) { return 0 }

  $stopped = 0
  $pids = $connections | Select-Object -ExpandProperty OwningProcess -Unique
  foreach ($pid in $pids) {
    $proc = Get-Process -Id $pid -ErrorAction SilentlyContinue
    if ($proc -and $proc.ProcessName -match "node|powershell|cmd") {
      Stop-Process -Id $pid -Force -ErrorAction SilentlyContinue
      $stopped++
    }
  }
  return $stopped
}

Write-Step "Stopping frontend/backend dev processes"
$stopped5173 = Stop-NodeByPort 5173
$stopped4000 = Stop-NodeByPort 4000
Write-Host "Stopped processes on 5173: $stopped5173"
Write-Host "Stopped processes on 4000: $stopped4000"

Write-Step "Stopping MySQL (mysqld.exe)"
$mysqlStopped = 0
$mysqlProcs = Get-CimInstance Win32_Process -Filter "name = 'mysqld.exe'" | Where-Object {
  $_.ExecutablePath -eq "D:\MySQL\install\MySQL Server 8.0\bin\mysqld.exe"
}
foreach ($proc in $mysqlProcs) {
  Stop-Process -Id $proc.ProcessId -Force -ErrorAction SilentlyContinue
  $mysqlStopped++
}
Write-Host "Stopped mysqld processes: $mysqlStopped"

Write-Step "Verifying ports"
$apiOpen = Test-NetConnection -ComputerName localhost -Port 4000 -WarningAction SilentlyContinue
$webOpen = Test-NetConnection -ComputerName localhost -Port 5173 -WarningAction SilentlyContinue
$dbOpen = Test-NetConnection -ComputerName localhost -Port 3306 -WarningAction SilentlyContinue

Write-Host ("4000 open: " + $apiOpen.TcpTestSucceeded)
Write-Host ("5173 open: " + $webOpen.TcpTestSucceeded)
Write-Host ("3306 open: " + $dbOpen.TcpTestSucceeded)

Write-Host ""
Write-Host "Done." -ForegroundColor Green
