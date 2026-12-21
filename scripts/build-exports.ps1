#requires -Version 7
<#
  Prison Break — build printable PDF exports.
  Produces:
    exports/Prison-Break-Dashboard.pdf
    exports/Prison-Break-01-Executive-Brief.pdf
    exports/Prison-Break-02-Impact-Model.pdf
    exports/Prison-Break-03-Field-Guide.pdf
    exports/Prison-Break-04-Insider-One-Pager.pdf

  Requirements: PowerShell 7+ and Microsoft Edge or Google Chrome.
  Usage: pwsh scripts/build-exports.ps1
#>
$ErrorActionPreference = 'Stop'

$root   = Split-Path -Parent $PSScriptRoot
$outDir = Join-Path $root 'exports'
$tmpDir = Join-Path ([IO.Path]::GetTempPath()) ('pb-exports-' + [guid]::NewGuid().ToString('N'))
New-Item -ItemType Directory -Force -Path $outDir, $tmpDir | Out-Null

$browser = @(
  "${env:ProgramFiles(x86)}\Microsoft\Edge\Application\msedge.exe",
  "$env:ProgramFiles\Microsoft\Edge\Application\msedge.exe",
  "$env:ProgramFiles\Google\Chrome\Application\chrome.exe",
  "${env:ProgramFiles(x86)}\Google\Chrome\Application\chrome.exe"
) | Where-Object { Test-Path -LiteralPath $_ } | Select-Object -First 1

if (-not $browser) { throw 'No Chromium-based browser (Edge or Chrome) found. Install one or print from a browser manually.' }

function ConvertTo-FileUrl([string]$path) {
  return 'file:///' + ($path -replace '\\', '/')
}

function Invoke-PrintToPdf([string]$sourceUrl, [string]$pdfPath, [int]$budgetMs = 8000) {
  if (Test-Path -LiteralPath $pdfPath) { Remove-Item -LiteralPath $pdfPath -Force }
  $browserArgs = @(
    '--headless=new',
    '--disable-gpu',
    '--no-sandbox',
    '--no-pdf-header-footer',
    "--virtual-time-budget=$budgetMs",
    "--print-to-pdf=$pdfPath",
    $sourceUrl
  )
  & $browser @browserArgs 2>$null | Out-Null
  # The browser may detach before the file finishes writing; wait briefly for a stable file.
  for ($i = 0; $i -lt 60; $i++) {
    if (Test-Path -LiteralPath $pdfPath) {
      $len = (Get-Item -LiteralPath $pdfPath).Length
      Start-Sleep -Milliseconds 250
      if ((Get-Item -LiteralPath $pdfPath).Length -eq $len -and $len -gt 1000) { return $len }
    } else {
      Start-Sleep -Milliseconds 250
    }
  }
  throw "PDF was not created or is empty: $pdfPath"
}

# The dashboard is ES-module driven, and browsers refuse to load ES modules from file:// URLs.
# Serve the folder on a loopback port for the duration of the export so the printed PDF contains
# the fully rendered page (state mode, atlas, charts) rather than static fallbacks.
function Start-LocalServer([string]$rootDir) {
  $probe = [System.Net.Sockets.TcpListener]::new([System.Net.IPAddress]::Loopback, 0)
  $probe.Start()
  $port = $probe.LocalEndpoint.Port
  $probe.Stop()

  $job = Start-Job -ArgumentList $rootDir, $port -ScriptBlock {
    param($rootDir, $port)
    $mime = @{
      '.html' = 'text/html; charset=utf-8'; '.js' = 'text/javascript; charset=utf-8'; '.mjs' = 'text/javascript; charset=utf-8';
      '.css' = 'text/css; charset=utf-8'; '.png' = 'image/png'; '.jpg' = 'image/jpeg'; '.svg' = 'image/svg+xml';
      '.json' = 'application/json; charset=utf-8'; '.csv' = 'text/csv; charset=utf-8'; '.md' = 'text/markdown; charset=utf-8';
      '.cff' = 'text/plain; charset=utf-8'; '.txt' = 'text/plain; charset=utf-8'; '.ico' = 'image/x-icon'
    }
    $rootFull = [System.IO.Path]::GetFullPath($rootDir).TrimEnd('\') + '\'
    $listener = [System.Net.Sockets.TcpListener]::new([System.Net.IPAddress]::Loopback, $port)
    $listener.Start()
    try {
      while ($true) {
        $client = $listener.AcceptTcpClient()
        try {
          $stream = $client.GetStream()
          $stream.ReadTimeout = 3000
          $stream.WriteTimeout = 3000
          $reader = [System.IO.StreamReader]::new($stream, [System.Text.Encoding]::ASCII, $false, 8192, $true)
          $requestLine = $reader.ReadLine()
          while ($true) {
            $line = $reader.ReadLine()
            if ([string]::IsNullOrEmpty($line)) { break }
          }
          $path = '/'
          if ($requestLine -and $requestLine -match '^[A-Z]+\s+(\S+)') { $path = $Matches[1] }
          $path = ($path -split '[?#]')[0]
          $path = [System.Uri]::UnescapeDataString($path)
          if ($path -eq '/' -or $path -eq '') { $path = '/index.html' }
          $full = [System.IO.Path]::GetFullPath((Join-Path $rootDir ($path.TrimStart('/') -replace '/', '\')))
          $status = '200 OK'
          $type = 'application/octet-stream'
          $body = [byte[]]@()
          if ($full.StartsWith($rootFull, [System.StringComparison]::OrdinalIgnoreCase) -and (Test-Path -LiteralPath $full -PathType Leaf)) {
            $body = [System.IO.File]::ReadAllBytes($full)
            $ext = [System.IO.Path]::GetExtension($full).ToLowerInvariant()
            if ($mime.ContainsKey($ext)) { $type = $mime[$ext] }
          } else {
            $status = '404 Not Found'
            $type = 'text/plain; charset=utf-8'
            $body = [System.Text.Encoding]::UTF8.GetBytes('Not found')
          }
          $head = "HTTP/1.1 $status`r`nContent-Type: $type`r`nContent-Length: $($body.Length)`r`nCache-Control: no-store`r`nConnection: close`r`n`r`n"
          $headBytes = [System.Text.Encoding]::ASCII.GetBytes($head)
          $stream.Write($headBytes, 0, $headBytes.Length)
          if ($body.Length -gt 0) { $stream.Write($body, 0, $body.Length) }
          $stream.Flush()
        } catch {
        } finally {
          $client.Close()
        }
      }
    } finally {
      $listener.Stop()
    }
  }

  # Wait until the loopback server accepts connections.
  $ready = $false
  for ($i = 0; $i -lt 80; $i++) {
    try {
      $c = [System.Net.Sockets.TcpClient]::new()
      $c.Connect('127.0.0.1', $port)
      $c.Close()
      $ready = $true
      break
    } catch {
      Start-Sleep -Milliseconds 150
    }
  }
  if (-not $ready) {
    Stop-Job -Job $job -ErrorAction SilentlyContinue
    Remove-Job -Job $job -Force -ErrorAction SilentlyContinue
    throw "Local preview server did not start on port $port"
  }
  return @{ Port = $port; Job = $job }
}

function Stop-LocalServer($server) {
  if (-not $server) { return }
  try { Stop-Job -Job $server.Job -ErrorAction SilentlyContinue } catch {}
  try { Remove-Job -Job $server.Job -Force -ErrorAction SilentlyContinue } catch {}
}

$docCss = @'
@page { margin: 17mm 15mm 18mm; }
* { box-sizing: border-box; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
html { -webkit-text-size-adjust: 100%; }
body { margin: 0; color: #151b21; background: #fff; font-family: "Segoe UI", system-ui, -apple-system, "Helvetica Neue", Arial, sans-serif; font-size: 10.4pt; line-height: 1.55; }
main.doc { max-width: 178mm; margin: 0 auto; }
h1, h2, h3, h4 { font-family: "Iowan Old Style", "Palatino Linotype", "Book Antiqua", Georgia, serif; font-weight: 700; color: #151b21; line-height: 1.12; letter-spacing: -0.01em; }
h1 { font-size: 25pt; margin: 0 0 10pt; }
h2 { font-size: 15.5pt; margin: 20pt 0 6pt; padding-top: 9pt; border-top: 2px solid #0e6b62; page-break-after: avoid; break-after: avoid; }
h3 { font-size: 12.6pt; margin: 14pt 0 4pt; page-break-after: avoid; break-after: avoid; }
h4 { font-size: 10.6pt; margin: 12pt 0 3pt; page-break-after: avoid; break-after: avoid; }
p { margin: 0 0 7pt; }
a { color: #0e6b62; text-decoration: none; border-bottom: 1px solid #b9d6d2; word-break: break-word; }
strong { font-weight: 650; }
hr { border: 0; border-top: 1px solid #d8d1c4; margin: 15pt 0; }
blockquote { margin: 9pt 0 11pt; padding: 8pt 13pt; background: #eef2f0; border-left: 3px solid #0e6b62; color: #2c3a37; border-radius: 0 4pt 4pt 0; page-break-inside: avoid; }
blockquote p { margin: 0; }
ul, ol { margin: 0 0 8pt; padding-left: 17pt; }
li { margin-bottom: 3pt; }
code { font-family: Consolas, "Liberation Mono", Menlo, monospace; font-size: 0.88em; background: #f1eee7; padding: 1pt 4pt; border-radius: 3pt; }
pre { background: #f1eee7; padding: 9pt 11pt; border-radius: 5pt; white-space: pre-wrap; word-break: break-word; page-break-inside: avoid; font-size: 8.8pt; line-height: 1.45; }
pre code { background: none; padding: 0; }
table { width: 100%; border-collapse: collapse; margin: 8pt 0 12pt; font-size: 8.7pt; line-height: 1.4; }
thead { display: table-header-group; }
th { text-align: left; font-size: 6.9pt; font-weight: 700; text-transform: uppercase; letter-spacing: 0.07em; color: #5c6772; border-bottom: 1.5px solid #c8c0b1; padding: 4pt 6pt 4pt 0; vertical-align: bottom; }
td { border-bottom: 1px solid #e6e0d5; padding: 5pt 6pt 5pt 0; vertical-align: top; }
tr { page-break-inside: avoid; }
.doc-head { display: flex; justify-content: space-between; align-items: baseline; border-bottom: 1px solid #d8d1c4; padding-bottom: 7pt; margin-bottom: 16pt; color: #5c6772; font-family: Consolas, "Liberation Mono", Menlo, monospace; font-size: 7.2pt; letter-spacing: 0.09em; text-transform: uppercase; }
.doc-head b { color: #0e6b62; }
'@

$docs = @(
  @{ src = 'docs/01-executive-brief.md'; name = '01-Executive-Brief';  title = 'Executive Brief' },
  @{ src = 'docs/02-impact-model.md';    name = '02-Impact-Model';    title = 'Impact Model Methodology' },
  @{ src = 'docs/03-field-guide.md';     name = '03-Field-Guide';     title = 'Insider Field Guide' },
  @{ src = 'docs/04-insider-one-pager.md'; name = '04-Insider-One-Pager'; title = 'Insider One-Pager' }
)

$server = $null
try {
  Write-Host "Prison Break — building PDF exports with $(Split-Path -Leaf $browser)"

  # 1) Dashboard (served over loopback so ES modules render the live page)
  $server   = Start-LocalServer $root
  $dashUrl  = "http://127.0.0.1:$($server.Port)/index.html"
  $dashPdf  = Join-Path $outDir 'Prison-Break-Dashboard.pdf'
  $dashSize = Invoke-PrintToPdf $dashUrl $dashPdf 12000
  Stop-LocalServer $server
  $server = $null
  Write-Host ("  {0,-42} {1,8:N0} KB" -f (Split-Path -Leaf $dashPdf), ($dashSize / 1KB))

  # 2) Companion documents (Markdown -> styled HTML -> PDF)
  foreach ($d in $docs) {
    $mdPath = Join-Path $root $d.src
    if (-not (Test-Path -LiteralPath $mdPath)) { throw "Missing source document: $mdPath" }
    $md   = Get-Content -LiteralPath $mdPath -Raw -Encoding UTF8
    $body = (ConvertFrom-Markdown -InputObject $md).Html
    $head = '<div class="doc-head"><span><b>Prison Break</b> &middot; AI &amp; decarceration</span><span>' + [System.Net.WebUtility]::HtmlEncode($d.title) + ' &middot; v1.2 &middot; Dec 21, 2026</span></div>'
    $page = '<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>' + [System.Net.WebUtility]::HtmlEncode($d.title) + ' — Prison Break</title><style>' + $docCss + '</style></head><body><main class="doc">' + $head + $body + '</main></body></html>'
    $tmpHtml = Join-Path $tmpDir ($d.name + '.html')
    Set-Content -LiteralPath $tmpHtml -Value $page -Encoding UTF8
    $pdfPath = Join-Path $outDir ('Prison-Break-' + $d.name + '.pdf')
    $size    = Invoke-PrintToPdf (ConvertTo-FileUrl $tmpHtml) $pdfPath
    Write-Host ("  {0,-42} {1,8:N0} KB" -f (Split-Path -Leaf $pdfPath), ($size / 1KB))
  }
}
finally {
  Stop-LocalServer $server
  Remove-Item -LiteralPath $tmpDir -Recurse -Force -ErrorAction SilentlyContinue
}

Write-Host "Done. Output: $outDir"
