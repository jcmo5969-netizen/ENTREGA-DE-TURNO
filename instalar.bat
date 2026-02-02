@echo off
echo Instalando dependencias del servidor...
cd server
call npm install
cd ..

echo.
echo Instalando dependencias del cliente...
cd client
call npm install
cd ..

echo.
echo Instalacion completada!
echo.
echo Para iniciar el sistema, ejecuta: iniciar.bat
pause



