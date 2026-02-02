@echo off
echo Iniciando sistema de gestion de camas...
echo.
echo El servidor backend estara en: http://localhost:5000
echo El cliente frontend estara en: http://localhost:3000
echo.
echo Presiona Ctrl+C para detener los servidores
echo.

start "Backend Server" cmd /k "cd server && npm run dev"
timeout /t 3 /nobreak >nul
start "Frontend Client" cmd /k "cd client && npm start"

echo.
echo Servidores iniciados en ventanas separadas
pause



