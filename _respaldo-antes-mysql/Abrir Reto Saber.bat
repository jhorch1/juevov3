@echo off
rem Abre Reto Saber como aplicacion de escritorio (Electron).
rem La primera vez instala lo necesario y arma el juego; despues abre rapido.
cd /d "%~dp0"
if not exist node_modules (
  echo Instalando por primera vez, espera un momento...
  call npm install
)
if not exist dist (
  echo Preparando el juego...
  call npx vite build
)
start "" /b npx electron .
