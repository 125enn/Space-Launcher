$ErrorActionPreference = 'Stop'
Set-Location (Join-Path $PSScriptRoot '..\desktop')
if (-not (Get-Command npm -ErrorAction SilentlyContinue)) { throw 'Node.js and npm are required.' }
npm install
if ($LASTEXITCODE -ne 0) { throw 'npm install failed.' }
npm test
if ($LASTEXITCODE -ne 0) { throw 'Desktop tests failed.' }
npm run check
if ($LASTEXITCODE -ne 0) { throw 'Desktop syntax checks failed.' }
npm run dist:win
if ($LASTEXITCODE -ne 0) { throw 'Windows installer build failed.' }
Write-Host 'Windows installer output is in desktop\dist.' -ForegroundColor Green
