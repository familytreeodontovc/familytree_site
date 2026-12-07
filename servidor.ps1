param([string]$Root = "$PSScriptRoot\site", [int]$Port = 8080)
# Servidor local simples, apenas para visualizar o site neste computador.
$Root = (Resolve-Path $Root).Path.TrimEnd('\')
$types = @{ '.html'='text/html; charset=utf-8'; '.css'='text/css; charset=utf-8'; '.js'='text/javascript; charset=utf-8'; '.json'='application/json; charset=utf-8'; '.xml'='application/xml; charset=utf-8'; '.txt'='text/plain; charset=utf-8'; '.webp'='image/webp'; '.png'='image/png'; '.jpg'='image/jpeg'; '.jpeg'='image/jpeg'; '.svg'='image/svg+xml'; '.woff2'='font/woff2'; '.ico'='image/x-icon'; '.mp4'='video/mp4' }
$l = New-Object System.Net.HttpListener
$l.Prefixes.Add("http://localhost:$Port/")
$l.Start()
Write-Host "Site em http://localhost:$Port/"
while ($l.IsListening) {
  $c = $l.GetContext()
  try {
    $p = [Uri]::UnescapeDataString($c.Request.Url.AbsolutePath).Replace('/', '\')
    $f = [IO.Path]::GetFullPath($Root + $p)
    $c.Response.Headers.Add('Cache-Control', 'no-store')
    if (-not ($f -eq $Root -or $f.StartsWith($Root + '\'))) { $c.Response.StatusCode = 403 }
    else {
      if ([IO.Directory]::Exists($f)) {
        if (-not $c.Request.Url.AbsolutePath.EndsWith('/')) { $c.Response.Redirect($c.Request.Url.AbsolutePath + '/'); $c.Response.Close(); continue }
        $f = Join-Path $f 'index.html'
      }
      if (-not [IO.File]::Exists($f)) { $c.Response.StatusCode = 404; $f = Join-Path $Root '404.html' }
      if ([IO.File]::Exists($f)) {
        $b = [IO.File]::ReadAllBytes($f)
        $t = $types[[IO.Path]::GetExtension($f).ToLower()]; if (-not $t) { $t = 'application/octet-stream' }
        $c.Response.ContentType = $t
        $c.Response.ContentLength64 = $b.Length
        if ($c.Request.HttpMethod -ne 'HEAD') { $c.Response.OutputStream.Write($b, 0, $b.Length) }
      }
    }
  } catch { }
  try { $c.Response.Close() } catch { }
}
