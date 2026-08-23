@echo off
title Sistema de Padron de Afiliados
color 1F
cls
echo ======================================================================
echo           SISTEMA DE REGISTRO Y PADRON DE AFILIADOS
echo              Compatible con Windows 7, 8, 10 y 11
echo ======================================================================
echo.
echo [1/3] Verificando entorno Node.js / dependencias...

IF NOT EXIST "node_modules" (
    echo [AVISO] Instalando dependencias necesarias por primera vez...
    echo Esto solo tardara unos momentos...
    call npm install
)

echo.
echo [2/3] Verificando compilacion de la aplicacion...
IF NOT EXIST "dist\index.html" (
    echo Compilando archivos optimizados para Windows...
    call npm run build
)

echo.
echo [3/3] Iniciando servidor local offline y abriendo en su navegador...
echo.
echo  - Direccion Local: http://localhost:3000
echo  - Para cerrar el sistema, cierre esta ventana negra.
echo.
start http://localhost:3000
call npx vite preview --port 3000 --host 127.0.0.1
pause
