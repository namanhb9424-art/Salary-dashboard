@echo off
REM Lets your phone reach the dashboard preview (port 3000) through Windows Firewall.
net session >nul 2>&1
if %errorlevel% neq 0 (
  echo.
  echo  Please RIGHT-CLICK this file and choose "Run as administrator".
  echo.
  pause
  exit /b 1
)
netsh advfirewall firewall delete rule name="Dashboard preview 3000" >nul 2>&1
netsh advfirewall firewall add rule name="Dashboard preview 3000" dir=in action=allow protocol=TCP localport=3000 profile=any
echo.
echo  Done. Port 3000 is now open. Try the address shown by "node local_preview.js" on your phone.
echo  To remove it later, run close_firewall.bat as administrator.
echo.
pause
