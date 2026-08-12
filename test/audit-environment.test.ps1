$ErrorActionPreference = 'Stop'

$projectRoot = Split-Path -Parent $PSScriptRoot
$auditScript = Join-Path $projectRoot 'scripts\audit-environment.ps1'
$tempReport = Join-Path ([System.IO.Path]::GetTempPath()) ("spark60-audit-{0}.md" -f [guid]::NewGuid())

try {
    if (-not (Test-Path -LiteralPath $auditScript)) {
        throw "Audit script not found: $auditScript"
    }

    & $auditScript -OutputPath $tempReport
    if ($LASTEXITCODE -ne 0) {
        throw "Audit script exit code was not 0: $LASTEXITCODE"
    }

    $report = Get-Content -LiteralPath $tempReport -Raw -Encoding UTF8
    $systemHeading = '## ' + [string]([char]0x7CFB) + [char]0x7EDF
    $gpuHeading = '## ' + [string]([char]0x663E) + [char]0x5361
    $cliHeading = '## ' + [string]([char]0x547D) + [char]0x4EE4 + [char]0x884C + [char]0x5DE5 + [char]0x5177
    $appsHeading = '## ' + [string]([char]0x73B0) + [char]0x6709 + [char]0x8F6F + [char]0x4EF6
    $requiredHeadings = @($systemHeading, $gpuHeading, $cliHeading, $appsHeading)
    foreach ($heading in $requiredHeadings) {
        if (-not $report.Contains($heading)) {
            throw "Environment report missing heading: $heading"
        }
    }

    Write-Output 'PASS: environment report contains all required sections.'
}
finally {
    if (Test-Path -LiteralPath $tempReport) {
        Remove-Item -LiteralPath $tempReport -Force
    }
}
