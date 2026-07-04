@echo off
echo ==========================================
echo    INICIANDO JAVIGARRI FILMS (SERVIDOR)
echo ==========================================
echo.
echo Iniciando servidor local para evitar bloqueos de YouTube...
echo.
start http://localhost:8000

REM Usa Python si está instalado, si no usa PowerShell
python -m http.server 8000 >nul 2>&1
if %errorlevel% neq 0 (
    powershell -Command "$listener = New-Object System.Net.HttpListener; $listener.Prefixes.Add('http://localhost:8000/'); $listener.Start(); Write-Host 'Servidor activo. Pulsa Ctrl+C para salir.'; while ($listener.IsListening) { $context = $listener.GetContext(); $request = $context.Request; $response = $context.Response; $localPath = $request.Url.LocalPath; if ($localPath -eq '/') { $localPath = '/index.html' }; $filePath = Join-Path $PWD $localPath; if (Test-Path $filePath -PathType Leaf) { $content = [System.IO.File]::ReadAllBytes($filePath); $response.ContentLength64 = $content.Length; $response.OutputStream.Write($content, 0, $content.Length); $response.Close() } else { $response.StatusCode = 404; $response.Close() } }"
)
