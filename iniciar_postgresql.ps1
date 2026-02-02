# Script para iniciar PostgreSQL y crear la base de datos

Write-Host "=== CONFIGURACION DE POSTGRESQL ===" -ForegroundColor Cyan

# Buscar servicios de PostgreSQL
$postgresServices = Get-Service | Where-Object {$_.Name -like "*postgres*"}

if ($postgresServices) {
    Write-Host "`nServicios de PostgreSQL encontrados:" -ForegroundColor Green
    $postgresServices | Format-Table Name, Status, DisplayName -AutoSize
    
    # Buscar servicios detenidos
    $stoppedServices = $postgresServices | Where-Object {$_.Status -eq 'Stopped'}
    
    if ($stoppedServices) {
        Write-Host "`nServicios detenidos encontrados:" -ForegroundColor Yellow
        foreach ($service in $stoppedServices) {
            Write-Host "  - $($service.Name) ($($service.DisplayName))" -ForegroundColor White
            try {
                Start-Service -Name $service.Name
                Write-Host "    ✓ Servicio iniciado correctamente" -ForegroundColor Green
            } catch {
                Write-Host "    ✗ Error al iniciar: $_" -ForegroundColor Red
                Write-Host "    Intenta ejecutar como Administrador" -ForegroundColor Yellow
            }
        }
    } else {
        Write-Host "`nTodos los servicios de PostgreSQL están corriendo." -ForegroundColor Green
    }
} else {
    Write-Host "`nNo se encontraron servicios de PostgreSQL." -ForegroundColor Red
    Write-Host "`nPosibles causas:" -ForegroundColor Yellow
    Write-Host "  1. PostgreSQL no está instalado" -ForegroundColor White
    Write-Host "  2. El servicio tiene un nombre diferente" -ForegroundColor White
    Write-Host "`nPara ver todos los servicios, ejecuta:" -ForegroundColor Cyan
    Write-Host "  Get-Service | Where-Object {`$_.DisplayName -like '*SQL*'}" -ForegroundColor Gray
}

Write-Host "`n=== SIGUIENTE PASO ===" -ForegroundColor Cyan
Write-Host "Después de iniciar PostgreSQL:" -ForegroundColor White
Write-Host "1. Abre pgAdmin o SQL Shell (psql)" -ForegroundColor Yellow
Write-Host "2. Crea la base de datos: CREATE DATABASE camas;" -ForegroundColor Yellow
Write-Host "3. Ejecuta el script: server\database\crear_base_camas.sql" -ForegroundColor Yellow


