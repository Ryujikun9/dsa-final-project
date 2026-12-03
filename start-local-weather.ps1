param(
  [ValidateSet('all', 'backend', 'frontend')]
  [string]$Service = 'all',
  [int]$BackendPort = 0,
  [int]$FrontendPort = 0
)

$ErrorActionPreference = 'Stop'
$projectRoot = $PSScriptRoot

function Find-FreePort([int]$PreferredPort) {
  if ($PreferredPort -gt 0) {
    $preferredListener = [System.Net.Sockets.TcpListener]::new([System.Net.IPAddress]::Loopback, $PreferredPort)
    try {
      $preferredListener.Start()
      return $PreferredPort
    } catch {
      # Fall back to an ephemeral port if the preferred one is already occupied.
    } finally {
      $preferredListener.Stop()
    }
  }

  $temporaryListener = [System.Net.Sockets.TcpListener]::new([System.Net.IPAddress]::Loopback, 0)
  try {
    $temporaryListener.Start()
    return $temporaryListener.LocalEndpoint.Port
  } finally {
    $temporaryListener.Stop()
  }
}

if ($Service -eq 'all') {
  $BackendPort = Find-FreePort 18083
  $FrontendPort = Find-FreePort 5180
  $scriptPath = '"' + $PSCommandPath + '"'

  Start-Process -FilePath 'powershell.exe' `
    -ArgumentList "-NoExit -ExecutionPolicy Bypass -File $scriptPath backend $BackendPort $FrontendPort" `
    -WorkingDirectory $projectRoot -WindowStyle Normal | Out-Null
  Start-Process -FilePath 'powershell.exe' `
    -ArgumentList "-NoExit -ExecutionPolicy Bypass -File $scriptPath frontend $BackendPort $FrontendPort" `
    -WorkingDirectory $projectRoot -WindowStyle Normal | Out-Null

  Write-Host 'Started the backend and frontend in two PowerShell windows.'
  Write-Host "Weather report: http://127.0.0.1:$FrontendPort/Weather-report-popup/index.html"
  Write-Host 'Leave both windows open while using the page; close them or press Ctrl+C to stop.'
  exit 0
}

if ($BackendPort -le 0) {
  throw 'Backend port was not provided. Run this script without parameters to start both services.'
}

if ($Service -eq 'backend') {
  $javaHome = $env:JAVA_HOME
  if ([string]::IsNullOrWhiteSpace($javaHome) -or -not (Test-Path (Join-Path $javaHome 'bin\java.exe'))) {
    $javaHome = 'C:\Program Files\Java\jdk-26.0.2.1'
  }
  if (-not (Test-Path (Join-Path $javaHome 'bin\java.exe'))) {
    throw 'JDK 25 or newer is required. Set JAVA_HOME to your JDK installation and run the launcher again.'
  }

  $env:JAVA_HOME = $javaHome
  $env:Path = "$javaHome\bin;$env:Path"
  $env:SERVER_PORT = "$BackendPort"
  $env:DB_URL = 'jdbc:h2:mem:codex-weather;DB_CLOSE_DELAY=-1'
  $env:DB_USERNAME = 'sa'
  $env:DB_PASSWORD = ''
  $env:DRRM_SCRAPER_SOURCES_0_ENABLED = 'false'
  $env:DRRM_SCRAPER_SOURCES_1_ENABLED = 'false'
  $env:DRRM_SCRAPER_SOURCES_2_ENABLED = 'false'
  $env:DRRM_SCRAPER_SOURCES_3_ENABLED = 'false'

  Set-Location (Join-Path $projectRoot 'backend')
  Write-Host "Starting the weather backend on port $BackendPort..."
  & .\mvnw.cmd spring-boot:run
  exit $LASTEXITCODE
}

if ($Service -eq 'frontend') {
  if ($FrontendPort -le 0) {
    throw 'Frontend port was not provided. Run this script without parameters to start both services.'
  }

  $env:WEATHER_BACKEND_URL = "http://localhost:$BackendPort"
  Set-Location (Join-Path $projectRoot 'frontend')
  Write-Host "Starting the frontend on port $FrontendPort..."
  & npm.cmd run dev -- --host 127.0.0.1 --port $FrontendPort --strictPort
  exit $LASTEXITCODE
}
