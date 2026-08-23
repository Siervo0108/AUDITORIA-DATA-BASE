@echo off
title Sistema de Padron de Afiliados
cls
echo Iniciando Sistema de Padron de Afiliados...
if exist "bin\index.html" (
    start "" "bin\index.html"
) else if exist "dist\index.html" (
    start "" "dist\index.html"
) else (
    start "" "index.html"
)
exit
