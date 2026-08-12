$ErrorActionPreference = 'Stop'

$projectRoot = Split-Path -Parent $PSScriptRoot
$nodeTests = @(
    (Join-Path $projectRoot 'test\content-package.test.mjs'),
    (Join-Path $projectRoot 'test\check-content-package-cli.test.mjs'),
    (Join-Path $projectRoot 'test\create-video.test.mjs'),
    (Join-Path $projectRoot 'test\create-video-cli.test.mjs'),
    (Join-Path $projectRoot 'test\project-structure.test.mjs')
)

& node --test @nodeTests
if ($LASTEXITCODE -ne 0) {
    Write-Error 'Node automated checks failed.'
    exit 1
}

$auditTest = Join-Path $projectRoot 'test\audit-environment.test.ps1'
& powershell.exe -ExecutionPolicy Bypass -File $auditTest
if ($LASTEXITCODE -ne 0) {
    Write-Error 'Environment audit check failed.'
    exit 1
}

$videoRoot = Join-Path $projectRoot 'Videos\V001'
$contentPackage = Get-ChildItem -LiteralPath $videoRoot -Filter '*.md' -File |
    Select-Object -First 1
if (-not $contentPackage) {
    Write-Error 'V001 content package was not found.'
    exit 1
}

$checker = Join-Path $projectRoot 'scripts\check-content-package.mjs'
& node $checker $contentPackage.FullName
$contentStatus = $LASTEXITCODE

if ($contentStatus -eq 1) {
    Write-Output 'INFO: V001 content package is pending.'
}
elseif ($contentStatus -eq 0) {
    Write-Output 'INFO: V001 content package is ready.'
}
else {
    Write-Error "Unexpected content checker exit code: $contentStatus"
    exit 1
}

Write-Output 'PASS: project skeleton and automated checks are valid.'
exit 0
