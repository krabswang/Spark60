param(
    [Parameter(Mandatory = $true)]
    [string]$OutputPath
)

$ErrorActionPreference = 'Stop'

function Convert-CodePoints {
    param([int[]]$CodePoints)
    return -join ($CodePoints | ForEach-Object { [char]$_ })
}

function Get-ToolLine {
    param(
        [string]$Name,
        [string[]]$Arguments
    )

    $command = Get-Command $Name -ErrorAction SilentlyContinue | Select-Object -First 1
    if (-not $command) {
        return "- $Name : NOT FOUND"
    }

    $version = ''
    try {
        $version = ((& $command.Source @Arguments 2>&1 | Select-Object -First 1) -join '').Trim()
    }
    catch {
        $version = 'version unavailable'
    }
    return "- $Name : $version ($($command.Source))"
}

$systemHeading = Convert-CodePoints @(0x7CFB, 0x7EDF)
$gpuHeading = Convert-CodePoints @(0x663E, 0x5361)
$cliHeading = Convert-CodePoints @(0x547D, 0x4EE4, 0x884C, 0x5DE5, 0x5177)
$appsHeading = Convert-CodePoints @(0x73B0, 0x6709, 0x8F6F, 0x4EF6)
$diskHeading = Convert-CodePoints @(0x78C1, 0x76D8)
$jianying = Convert-CodePoints @(0x526A, 0x6620)

$os = Get-CimInstance Win32_OperatingSystem
$cpu = Get-CimInstance Win32_Processor | Select-Object -First 1
$computer = Get-CimInstance Win32_ComputerSystem
$volumes = Get-Volume | Where-Object { $_.DriveLetter } | Sort-Object DriveLetter

$gpuLines = @()
$nvidia = Get-Command nvidia-smi.exe -ErrorAction SilentlyContinue | Select-Object -First 1
if ($nvidia) {
    $gpuData = & $nvidia.Source --query-gpu=name,driver_version,memory.total --format=csv,noheader 2>&1
    if ($LASTEXITCODE -eq 0) {
        $gpuLines += "- $gpuData"
    }
    else {
        $gpuLines += '- nvidia-smi query failed'
    }
}
else {
    $videoControllers = Get-CimInstance Win32_VideoController
    foreach ($controller in $videoControllers) {
        $gpuLines += "- $($controller.Name), driver $($controller.DriverVersion)"
    }
}

$uninstallRoots = @(
    'HKLM:\Software\Microsoft\Windows\CurrentVersion\Uninstall\*',
    'HKLM:\Software\WOW6432Node\Microsoft\Windows\CurrentVersion\Uninstall\*',
    'HKCU:\Software\Microsoft\Windows\CurrentVersion\Uninstall\*'
)
$installedApps = Get-ItemProperty $uninstallRoots -ErrorAction SilentlyContinue |
    Where-Object {
        $_.DisplayName -and (
            $_.DisplayName -match 'CapCut|Chrome|Comfy|NVIDIA|Python|Node|FFmpeg' -or
            $_.DisplayName -like "*$jianying*"
        )
    } |
    Sort-Object DisplayName -Unique

$appLines = @()
foreach ($app in $installedApps) {
    $version = if ($app.DisplayVersion) { $app.DisplayVersion } else { 'unknown' }
    $appLines += "- $($app.DisplayName) : $version"
}
$clipchamp = Get-AppxPackage Clipchamp.Clipchamp -ErrorAction SilentlyContinue
if ($clipchamp) {
    $appLines += "- Clipchamp : $($clipchamp.Version)"
}
if (-not ($installedApps | Where-Object { $_.DisplayName -match 'Comfy' })) {
    $appLines += '- ComfyUI : NOT FOUND'
}
if (-not ($installedApps | Where-Object { $_.DisplayName -match 'CapCut' -or $_.DisplayName -like "*$jianying*" })) {
    $appLines += "- $jianying / CapCut : NOT FOUND"
}

$lines = @(
    '# Spark60 Environment Report',
    '',
    "Generated: $(Get-Date -Format 'yyyy-MM-dd HH:mm:ss zzz')",
    '',
    "## $systemHeading",
    '',
    "- OS : $($os.Caption)",
    "- Version : $($os.Version), build $($os.BuildNumber)",
    "- Architecture : $($os.OSArchitecture)",
    "- CPU : $($cpu.Name.Trim())",
    "- Memory : $([math]::Round($computer.TotalPhysicalMemory / 1GB, 1)) GB",
    '',
    "## $gpuHeading",
    ''
)
$lines += $gpuLines
$lines += @('', "## $diskHeading", '')
foreach ($volume in $volumes) {
    $lines += "- $($volume.DriveLetter): size $([math]::Round($volume.Size / 1GB, 1)) GB, free $([math]::Round($volume.SizeRemaining / 1GB, 1)) GB"
}
$lines += @(
    '',
    "## $cliHeading",
    '',
    (Get-ToolLine -Name 'git' -Arguments @('--version')),
    (Get-ToolLine -Name 'node' -Arguments @('--version')),
    (Get-ToolLine -Name 'npm' -Arguments @('--version')),
    (Get-ToolLine -Name 'py' -Arguments @('--version')),
    (Get-ToolLine -Name 'ffmpeg' -Arguments @('-version')),
    '',
    "## $appsHeading",
    ''
)
$lines += $appLines
$lines += @(
    '',
    '> NOT FOUND means this audit did not find an installation record. It does not inspect accounts, licenses, or browser login state.',
    ''
)

$absoluteOutput = [System.IO.Path]::GetFullPath($OutputPath)
$outputDirectory = Split-Path -Parent $absoluteOutput
if ($outputDirectory) {
    New-Item -ItemType Directory -Force -Path $outputDirectory | Out-Null
}
[System.IO.File]::WriteAllText(
    $absoluteOutput,
    ($lines -join [Environment]::NewLine),
    [System.Text.UTF8Encoding]::new($true)
)

Write-Output "Environment report written: $absoluteOutput"
exit 0
