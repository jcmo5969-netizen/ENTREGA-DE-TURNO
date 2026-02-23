# Libera los puertos 5000 (backend) y 3000 (frontend) en Windows
$ports = @(5000, 3000)
foreach ($port in $ports) {
  $line = cmd /c "netstat -ano | findstr :$port"
  if ($line) {
    $parts = $line -split '\s+'
    $processId = $parts[-1]
    if ($processId -match '^\d+$') {
      Write-Host "Cerrando proceso en puerto $port (PID: $processId)..."
      taskkill /PID $processId /F 2>$null
      Write-Host "Puerto $port liberado."
    }
  } else {
    Write-Host "Puerto $port no estaba en uso."
  }
}
Write-Host ""
Write-Host "Listo. Ejecuta: npm run dev"
