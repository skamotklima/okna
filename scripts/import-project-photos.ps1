param([Parameter(Mandatory=$true)][string]$ArchiveDirectory)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Drawing
$root = (Get-Location).Path
$manifest = [ordered]@{}
$replacements = @{}
$encoder = [Drawing.Imaging.ImageCodecInfo]::GetImageEncoders() | Where-Object MimeType -eq 'image/jpeg'
function Write-Photo([Drawing.Image]$image, [string]$target, [int]$max, [long]$quality) {
  [IO.Directory]::CreateDirectory([IO.Path]::GetDirectoryName($target)) | Out-Null
  $scale = [Math]::Min(1, $max / [Math]::Max($image.Width, $image.Height))
  $bitmap = [Drawing.Bitmap]::new([Math]::Max(1,[int]($image.Width*$scale)), [Math]::Max(1,[int]($image.Height*$scale)))
  $graphics = [Drawing.Graphics]::FromImage($bitmap)
  $graphics.InterpolationMode = [Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
  $graphics.Clear([Drawing.Color]::White)
  $graphics.DrawImage($image, 0, 0, $bitmap.Width, $bitmap.Height)
  $parameters = [Drawing.Imaging.EncoderParameters]::new(1)
  $parameters.Param[0] = [Drawing.Imaging.EncoderParameter]::new([Drawing.Imaging.Encoder]::Quality, $quality)
  $bitmap.Save($target, $encoder, $parameters)
  $parameters.Dispose(); $graphics.Dispose(); $bitmap.Dispose()
}
foreach ($folder in (Get-ChildItem -LiteralPath $ArchiveDirectory -Directory | Sort-Object Name)) {
  $number = [int]$folder.Name.Substring(0,2)
  $collection = 'collection-{0:00}' -f $number
  $index = 0
  foreach ($file in (Get-ChildItem -LiteralPath $folder.FullName -File | Where-Object Extension -in '.jpg','.jpeg','.png' | Sort-Object Name)) {
    $index++
    $name = 'v1-{0:00}.jpg' -f $index
    $key = "$collection/$name"
    $image = [Drawing.Image]::FromFile($file.FullName)
    try {
      $manifest[$key] = @{width=$image.Width; height=$image.Height}
      Write-Photo $image (Join-Path $root "public/illustrations/photo_succ/$key") 2000 90
      foreach ($size in @(480,900,1400)) { Write-Photo $image (Join-Path $root "public/illustrations/photo_succ_optimized/$size/$key") $size 82 }
      Write-Photo $image (Join-Path $root "public/illustrations/photo_succ_blur/$key") 48 45
    } finally { $image.Dispose() }
    $oldName = $file.Name -replace '^\d+__','' -replace '^ОБЛОЖКА__',''
    $oldName = [IO.Path]::ChangeExtension($oldName,'.jpg')
    $replacements["/illustrations/photo_succ/$collection/$oldName"] = "/illustrations/photo_succ/$key"
  }
  Write-Output "$collection : $index photos"
}
$utf8 = [Text.UTF8Encoding]::new($false)
[IO.File]::WriteAllText((Join-Path $root 'public/illustrations/photo_succ_manifest.json'), ($manifest | ConvertTo-Json -Depth 4), $utf8)
foreach ($file in (Get-ChildItem app -Recurse -File | Where-Object Extension -in '.vue','.ts')) {
  $content = [IO.File]::ReadAllText($file.FullName)
  $updated = $content
  foreach ($entry in $replacements.GetEnumerator()) { $updated = $updated.Replace($entry.Key,$entry.Value) }
  if ($updated -ne $content) { [IO.File]::WriteAllText($file.FullName,$updated,$utf8) }
}
