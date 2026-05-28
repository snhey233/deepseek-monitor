@echo off
chcp 65001 >nul
cd /d "%~dp0"
start "" "%~dp0electron.exe" "%~dp0."
exit
