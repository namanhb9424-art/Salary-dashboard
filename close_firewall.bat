@echo off
net session >nul 2>&1
if %errorlevel% neq 0 (
  echo Please RIGHT-CLICK this file and choose "Run as administrator".
  pause
  exit /b 1
)
netsh advfirewall firewall delete rule name="Dashboard preview 3000"
echo Firewall rule removed.
pause
