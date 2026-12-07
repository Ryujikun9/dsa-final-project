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
  $BackendPort = Find-FreePort 18081
  $FrontendPort = Find-FreePort 5180
  $scriptPath = '"' + $PSCommandPath + '"'

  Start-Process -FilePath 'powershell.exe' `
    -ArgumentList "-NoExit -ExecutionPolicy Bypass -File $scriptPath backend $BackendPort $FrontendPort" `
    -WorkingDirectory $projectRoot -WindowStyle Normal | Out-Null

  Write-Host "Waiting for the weather backend on port $BackendPort..."
  $backendReady = $false
  $healthUrl = "http://127.0.0.1:$BackendPort/api/health"
  for ($attempt = 0; $attempt -lt 60; $attempt++) {
    try {
      $health = Invoke-WebRequest -Uri $healthUrl -UseBasicParsing -TimeoutSec 2
      if ($health.StatusCode -eq 200) {
        $backendReady = $true
        break
      }
    } catch {
      Start-Sleep -Seconds 2
    }
  }

  if (-not $backendReady) {
    Write-Error "The backend did not become ready at $healthUrl. Check the backend PowerShell window for its startup error. The frontend was not started."
    exit 1
  }

  Write-Host 'Weather backend is ready.'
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
  # Load the local OpenWeather key for this backend process without printing it.
  # A key already supplied in the environment takes precedence over backend/.env.
  if ([string]::IsNullOrWhiteSpace($env:OPENWEATHER_API_KEY)) {
    $weatherEnvPath = Join-Path $projectRoot 'backend\.env'
    if (Test-Path -LiteralPath $weatherEnvPath) {
      $weatherKeyLine = Get-Content -LiteralPath $weatherEnvPath |
        Where-Object { $_ -match '^\s*OPENWEATHER_API_KEY\s*=' } |
        Select-Object -Last 1
      if ($weatherKeyLine -match '^\s*OPENWEATHER_API_KEY\s*=\s*(.*?)\s*$') {
        $weatherKey = $Matches[1].Trim().Trim('"').Trim("'")
        if ($weatherKey -and $weatherKey -ne 'replace_with_your_key') {
          $env:OPENWEATHER_API_KEY = $weatherKey
        }
      }
    }
  }

  function Get-CompatibleJavaHome([string]$candidate) {
    if ([string]::IsNullOrWhiteSpace($candidate)) { return $null }
    $javaExe = Join-Path $candidate 'bin\java.exe'
    if (-not (Test-Path $javaExe)) { return $null }
    $startInfo = New-Object System.Diagnostics.ProcessStartInfo
    $startInfo.FileName = $javaExe
    $startInfo.Arguments = '-version'
    $startInfo.UseShellExecute = $false
    $startInfo.RedirectStandardOutput = $true
    $startInfo.RedirectStandardError = $true
    $javaProcess = New-Object System.Diagnostics.Process
    $javaProcess.StartInfo = $startInfo
    try {
      [void]$javaProcess.Start()
      $versionOutput = $javaProcess.StandardOutput.ReadToEnd()
      $versionError = $javaProcess.StandardError.ReadToEnd()
      $javaProcess.WaitForExit()
      $versionText = "$versionOutput`n$versionError"
    } catch {
      return $null
    } finally {
      $javaProcess.Dispose()
    }
    if ($versionText -match 'version\s+"?(\d+)') {
      $major = [int]$Matches[1]
      if ($major -ge 17) { return $candidate }
    }
    return $null
  }

  $javaHome = Get-CompatibleJavaHome $env:JAVA_HOME
  if (-not $javaHome) {
    $javaCommands = Get-Command java.exe -All -ErrorAction SilentlyContinue
    foreach ($javaCommand in $javaCommands) {
      $pathCandidate = Split-Path (Split-Path $javaCommand.Source -Parent) -Parent
      $javaHome = Get-CompatibleJavaHome $pathCandidate
      if ($javaHome) { break }
    }
  }
  if (-not $javaHome) {
    $searchRoots = @(
      "$env:ProgramFiles\Java",
      "$env:ProgramFiles\Eclipse Adoptium",
      "$env:ProgramFiles\Microsoft",
      "$env:ProgramFiles\Amazon Corretto",
      "$env:LOCALAPPDATA\Programs\Eclipse Adoptium"
    ) | Where-Object { Test-Path $_ }
    foreach ($searchRoot in $searchRoots) {
      foreach ($jdkDirectory in (Get-ChildItem -LiteralPath $searchRoot -Directory -ErrorAction SilentlyContinue | Sort-Object Name -Descending)) {
        $javaHome = Get-CompatibleJavaHome $jdkDirectory.FullName
        if ($javaHome) { break }
      }
      if ($javaHome) { break }
    }
  }
  if (-not $javaHome) {
    throw 'A JDK 17 or newer was not found. Install a JDK and set JAVA_HOME to its folder, then run the launcher again.'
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

  $env:WEATHER_BACKEND_URL = "http://127.0.0.1:$BackendPort"
  Set-Location (Join-Path $projectRoot 'frontend')
  Write-Host "Starting the frontend on port $FrontendPort..."
  & npm.cmd run dev -- --host 127.0.0.1 --port $FrontendPort --strictPort
  exit $LASTEXITCODE
}
