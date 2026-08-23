@echo off
title Generador de Ejecutable Windows (.EXE)
color 2F
cls
echo ======================================================================
echo           GENERADOR DE INSTALADOR Y PORTABLE .EXE PARA WINDOWS
echo                   (Windows 7, 8, 10 y 11 - 64-bit / 32-bit)
echo ======================================================================
echo.
echo [1/3] Compilando la aplicacion web (Vite)...
call npm run build
if %errorlevel% neq 0 (
    echo [ERROR] Error durante la compilacion de Vite.
    pause
    exit /b %errorlevel%
)

echo.
echo [2/3] Instalando dependencias de empaquetado de escritorio (Electron)...
call npm install --save-dev electron electron-builder
if %errorlevel% neq 0 (
    echo [ERROR] Error instalando electron / electron-builder.
    pause
    exit /b %errorlevel%
)

echo.
echo [3/3] Construyendo el archivo ejecutable (.exe)...
call npm run build:win
if %errorlevel% neq 0 (
    echo [ERROR] Error construyendo el ejecutable.
    pause
    exit /b %errorlevel%
)

echo.
echo ======================================================================
echo   EXITO! El ejecutable se ha generado correctamente.
echo   Revise la carpeta: "dist-electron" o "release"
echo ======================================================================
echo.
pause
