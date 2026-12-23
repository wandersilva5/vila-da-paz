@echo off
setlocal
title Vila da Paz - Servidor
cd /d "%~dp0server"

where node >nul 2>nul
if errorlevel 1 (
  echo Node.js nao encontrado no PATH. Instale o Node.js e tente novamente.
  pause
  exit /b 1
)

if not exist node_modules (
  echo Instalando dependencias...
  call npm install --no-audit --no-fund
  if errorlevel 1 (
    echo Falha no npm install.
    pause
    exit /b 1
  )
)

echo Compilando servidor...
call npm run build
if errorlevel 1 (
  echo Falha no build do servidor.
  pause
  exit /b 1
)

echo.
echo ============================================
echo  Vila da Paz - servidor em execucao
echo  Porta: 3000 (TCP)
echo.
echo  IP(s) deste PC na rede:
for /f "usebackq delims=" %%a in (`powershell -NoProfile -Command "Get-NetIPAddress -AddressFamily IPv4 ^| Where-Object { $_.IPAddress -notlike '127.*' -and $_.IPAddress -notlike '169.254.*' -and $_.InterfaceAlias -notlike 'vEthernet*' } ^| Select-Object -ExpandProperty IPAddress"`) do echo    http://%%a:3000
echo.
echo  No celular, na tela inicial do app, toque no icone de servidor
echo  (canto superior direito) e informe o endereco acima.
echo  O celular e o PC precisam estar no mesmo Wi-Fi.
echo.
echo  Se o celular nao conectar, libere o Node.js / porta 3000 no
echo  Firewall do Windows (ou execute este .bat como administrador
echo  na primeira vez).
echo  Feche esta janela para parar o servidor.
echo ============================================
echo.

call npm start
pause
