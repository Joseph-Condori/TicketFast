@echo off
setlocal
where mvn >nul 2>nul
if %ERRORLEVEL%==0 (
  mvn %*
  exit /b %ERRORLEVEL%
)
echo No se encontro Maven en el PATH. Instale Apache Maven 3.9+ para ejecutar el proyecto.
exit /b 1
