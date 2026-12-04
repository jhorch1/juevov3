@echo off
rem Abre Reto Saber como aplicacion de escritorio (con MySQL si esta disponible).
cd /d "%~dp0"
if not exist node_modules\mysql2 (
  echo Instalando lo necesario, espera un momento...
  call npm install
)
call npx vite build
start "" /b npx electron .
