@echo off
chcp 65001 >nul
setlocal
cd /d "%~dp0"
title Excel 30 Hari - server lokal

where node >nul 2>&1
if errorlevel 1 (
  echo Node.js tidak ditemukan. Pasang Node.js 22 atau lebih baru dari https://nodejs.org/ lalu jalankan lagi.
  pause
  exit /b 1
)
for /f "tokens=1 delims=." %%v in ('node -p "process.versions.node"') do set "NODE_MAJOR=%%v"
if %NODE_MAJOR% LSS 22 (
  echo Node.js %NODE_MAJOR% terdeteksi. Butuh Node.js 22 atau lebih baru.
  pause
  exit /b 1
)

if not defined PORT set "PORT=4173"
if not defined HOST set "HOST=127.0.0.1"

if not exist "node_modules\vite" (
  echo Memasang dependensi ^(npm ci^)...
  call npm ci
  if errorlevel 1 (
    echo Gagal memasang dependensi. Periksa koneksi internet lalu coba lagi.
    pause
    exit /b 1
  )
)

if not exist "dist\index.html" goto :bangun
if not exist "server\dist\server.mjs" goto :bangun
goto :jalankan

:bangun
echo Membangun aplikasi dan server...
call npm run build
if errorlevel 1 (
  echo Build gagal. Periksa pesan di atas.
  pause
  exit /b 1
)

:jalankan
echo.
echo Excel 30 Hari berjalan di http://%HOST%:%PORT%
echo Tekan Ctrl+C di jendela ini untuk menghentikan server.
echo.
if /i not "%EXCEL30_BUKA%"=="0" (
  start "" /b powershell -NoProfile -WindowStyle Hidden -Command "for($i=0;$i -lt 40;$i++){try{Invoke-WebRequest -UseBasicParsing 'http://127.0.0.1:%PORT%/api/sehat' -TimeoutSec 1 | Out-Null; break}catch{Start-Sleep -Milliseconds 250}}; Start-Process 'http://127.0.0.1:%PORT%'"
)
node server\dist\server.mjs
if errorlevel 1 (
  echo Server berhenti dengan galat. Mungkin port %PORT% sudah dipakai aplikasi lain.
  pause
  exit /b 1
)
endlocal
