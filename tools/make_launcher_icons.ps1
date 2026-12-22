param(
  [int]$MasterSize = 1024
)

$ErrorActionPreference = "Stop"

$root = Split-Path -Parent $PSScriptRoot
$logoSvg = Join-Path $root "app\assets\svg\logo.svg"
$resDir = Join-Path $root "app\android\app\src\main\res"

$browsers = @(
  "C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe",
  "C:\Program Files\Google\Chrome\Application\chrome.exe"
)
$browser = $browsers | Where-Object { Test-Path $_ } | Select-Object -First 1
if (-not $browser) { throw "Nenhum navegador Chromium encontrado (Edge/Chrome)." }

$svg = Get-Content -Raw -Encoding UTF8 $logoSvg
$svg = [regex]::Replace($svg, '<svg([^>]*?)width="\d+"([^>]*?)height="\d+"([^>]*)>', '<svg$1width="100%"$2height="100%"$3 preserveAspectRatio="xMidYMid meet">')

$tmp = Join-Path ([System.IO.Path]::GetTempPath()) ("vdp-icons-" + [guid]::NewGuid().ToString("N"))
New-Item -ItemType Directory -Path $tmp | Out-Null
$html = Join-Path $tmp "icon.html"
$master = Join-Path $tmp "master.png"
$page = "<!doctype html><html><head><meta charset='utf-8'><style>html,body{margin:0;padding:0;width:100%;height:100%;background:#0B1418;overflow:hidden}svg{display:block;width:100%;height:100%}</style></head><body>$svg</body></html>"
[System.IO.File]::WriteAllText($html, $page, (New-Object System.Text.UTF8Encoding $false))
$fileUrl = "file:///" + ($html -replace "\\", "/")

$prevEap = $ErrorActionPreference
$ErrorActionPreference = "Continue"
& $browser --headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=1 "--window-size=$MasterSize,$MasterSize" "--user-data-dir=$(Join-Path $tmp 'profile')" "--screenshot=$master" $fileUrl 2>&1 | Out-Null
$ErrorActionPreference = $prevEap
if (-not (Test-Path $master)) { throw "Falha ao renderizar o icone mestre." }

Add-Type -AssemblyName System.Drawing
$src = [System.Drawing.Image]::FromFile($master)

function Save-Resized([System.Drawing.Image]$source, [int]$size, [string]$outPath) {
  $dir = Split-Path -Parent $outPath
  if (-not (Test-Path $dir)) { New-Item -ItemType Directory -Path $dir | Out-Null }
  $bmp = New-Object System.Drawing.Bitmap $size, $size
  $g = [System.Drawing.Graphics]::FromImage($bmp)
  $g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $g.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::HighQuality
  $g.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality
  $g.CompositingQuality = [System.Drawing.Drawing2D.CompositingQuality]::HighQuality
  $g.DrawImage($source, 0, 0, $size, $size)
  $g.Dispose()
  $bmp.Save($outPath, [System.Drawing.Imaging.ImageFormat]::Png)
  $bmp.Dispose()
}

$targets = @(
  @{ Folder = "mipmap-mdpi"; Size = 48; Name = "ic_launcher.png" },
  @{ Folder = "mipmap-hdpi"; Size = 72; Name = "ic_launcher.png" },
  @{ Folder = "mipmap-xhdpi"; Size = 96; Name = "ic_launcher.png" },
  @{ Folder = "mipmap-xxhdpi"; Size = 144; Name = "ic_launcher.png" },
  @{ Folder = "mipmap-xxxhdpi"; Size = 192; Name = "ic_launcher.png" },
  @{ Folder = "drawable-nodpi"; Size = 384; Name = "splash_logo.png" }
)

foreach ($t in $targets) {
  $out = Join-Path (Join-Path $resDir $t.Folder) $t.Name
  Save-Resized $src $t.Size $out
  Write-Output ("{0}/{1} ({2}x{2})" -f $t.Folder, $t.Name, $t.Size)
}

$storeDir = Join-Path $root "app\assets\icon"
Save-Resized $src 1024 (Join-Path $storeDir "play_store_icon_1024.png")
Write-Output "app/assets/icon/play_store_icon_1024.png (1024x1024)"

$src.Dispose()
Remove-Item -Recurse -Force $tmp
