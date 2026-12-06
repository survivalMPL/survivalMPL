# Export a deck to PDF (for the room PC's USB stick) and to per-slide PNGs for checking.
#   pwsh dev/Germany/build/export-pdf.ps1                       # methods deck
#   pwsh dev/Germany/build/export-pdf.ps1 -Variant engineering  # engineering deck
param([string]$Variant = "")
$name = "CFE-CMStatistics-2026-survivalMPL" + ($(if ($Variant) { "-$Variant" } else { "" }))
$deck = Resolve-Path (Join-Path $PSScriptRoot "..\$name.pptx")
$pdf  = [IO.Path]::ChangeExtension($deck, ".pdf")
$png  = Join-Path $PSScriptRoot ("..\render" + ($(if ($Variant) { "-$Variant" } else { "" })))
New-Item -ItemType Directory -Force $png | Out-Null
Get-ChildItem $png -Filter *.PNG | Remove-Item -Force
$app = New-Object -ComObject PowerPoint.Application
try {
  $p = $app.Presentations.Open($deck, $true, $false, $false)
  $p.SaveAs($pdf, 32)
  $p.Export((Resolve-Path $png).Path, "PNG", 1600, 900)
  $p.Close()
} finally { $app.Quit() }
"wrote $pdf"
