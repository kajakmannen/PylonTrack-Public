# Runs an npm script for this project using a portable Node.js installation.
#
# Node.js is located in this order:
#   1. The PYLONTRACK_NODE_DIR environment variable (folder containing node.exe).
#   2. A node.exe already on PATH.
#   3. The newest node-v* folder under %LOCALAPPDATA%\PylonTrackTools.
# PATH is changed for this PowerShell process only. Nothing is installed globally.
#
# Usage (from the project root):
#   powershell -NoProfile -ExecutionPolicy Bypass -File scripts\dev.ps1
#   powershell -NoProfile -ExecutionPolicy Bypass -File scripts\dev.ps1 -Script build

param(
  [string]$Script = 'dev'
)

$ErrorActionPreference = 'Stop'
$projectRoot = Split-Path -Parent $PSScriptRoot

$nodeDir = $env:PYLONTRACK_NODE_DIR
if (-not $nodeDir -and -not (Get-Command node -ErrorAction SilentlyContinue)) {
  $toolsRoot = Join-Path $env:LOCALAPPDATA 'PylonTrackTools'
  $nodeDir = Get-ChildItem -Path $toolsRoot -Directory -Filter 'node-v*' -ErrorAction SilentlyContinue |
    Sort-Object { [version]($_.Name -replace '^node-v', '' -replace '-win.*$', '') } -Descending |
    Select-Object -First 1 -ExpandProperty FullName
}

if ($nodeDir) {
  if (-not (Test-Path -LiteralPath (Join-Path $nodeDir 'node.exe'))) {
    throw "node.exe was not found in '$nodeDir'. Check PYLONTRACK_NODE_DIR."
  }
  $env:Path = "$nodeDir;$env:Path"
}

if (-not (Get-Command node -ErrorAction SilentlyContinue)) {
  throw 'Node.js was not found. Set PYLONTRACK_NODE_DIR to the folder containing node.exe, or install Node.js 26 LTS.'
}

Write-Host "Using Node.js $(node -v) from $((Get-Command node).Source)"
Set-Location -LiteralPath $projectRoot
npm run $Script
exit $LASTEXITCODE
