@echo off
rem Crea el .exe portable de Reto Saber con los ultimos cambios.
cd /d "%~dp0"
call npm install
call npm run exe:portable
echo.
echo Listo. El archivo esta en la carpeta "instaladores".
echo Si usas MySQL, copia servidor\config.json junto al .exe (con el nombre config.json).
start "" explorer "%~dp0instaladores"
pause
