@echo off
chcp 65001 >nul
cd /d "%~dp0"
where node >nul 2>nul || (echo Node.js bulunamadı. https://nodejs.org adresinden LTS sürümünü kurun. & pause & exit /b 1)
if not exist node_modules (
  echo İlk çalıştırma: gerekli paketler kuruluyor, birkaç dakika sürebilir...
  call npm.cmd install || (pause & exit /b 1)
)
call npm.cmd start || pause
