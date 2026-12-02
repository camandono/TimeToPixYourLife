$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add('http://localhost:8080/')
$listener.Start()
Write-Host "Server läuft auf http://localhost:8080"
$mime = @{
    '.html'='text/html; charset=utf-8'
    '.js'='application/javascript'
    '.css'='text/css'
    '.json'='application/json'
    '.png'='image/png'
    '.jpg'='image/jpeg'
    '.svg'='image/svg+xml'
    '.woff'='font/woff'
    '.woff2'='font/woff2'
}
while ($listener.IsListening) {
    $ctx = $listener.GetContext()
    $req = $ctx.Request
    $res = $ctx.Response
    $path = $req.Url.LocalPath.TrimStart('/')
    if ($path -eq '') { $path = 'index.html' }
    $fullPath = Join-Path (Get-Location) $path
    if (Test-Path $fullPath -PathType Leaf) {
        $bytes = [System.IO.File]::ReadAllBytes($fullPath)
        $ext = [IO.Path]::GetExtension($path)
        $ct = $mime[$ext]
        if (-not $ct) { $ct = 'application/octet-stream' }
        $res.ContentType = $ct
        $res.ContentLength64 = $bytes.Length
        $res.OutputStream.Write($bytes, 0, $bytes.Length)
    } else {
        $res.StatusCode = 404
    }
    $res.Close()
}