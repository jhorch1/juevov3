@echo off
rem Crea el .exe portable de Reto Saber con los ultimos cambios.
cd /d "%~dp0"
call npm run exe:portable
echo.
echo Listo. El archivo esta en la carpeta "instaladores".
start "" explorer "%~dp0instaladores"
pause
