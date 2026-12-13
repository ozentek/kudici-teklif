@echo off
chcp 65001 >nul
cd /d "%~dp0"
git add -A
git commit -q -m "Güncelleme %date% %time%" || echo Yeni değişiklik yok, yine de gönderiliyor...
git push -q || (echo Gönderilemedi. İnternet bağlantısını kontrol edin. & pause & exit /b 1)
echo.
echo Gönderildi. Telefondaki link 1-2 dakika içinde güncellenir.
pause
