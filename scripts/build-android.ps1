$ErrorActionPreference = 'Stop'
$androidDir = Join-Path $PSScriptRoot '..\android'
Set-Location $androidDir
if (-not (Get-Command gradle -ErrorAction SilentlyContinue)) { throw 'Gradle is not on PATH. Open the android folder in Android Studio and build app > Tasks > build > assembleDebug.' }
gradle assembleDebug
if ($LASTEXITCODE -ne 0) { throw 'Android APK build failed.' }
Write-Host 'APK output is in android\app\build\outputs\apk\debug.' -ForegroundColor Green
