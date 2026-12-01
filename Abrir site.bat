@echo off
start "" /min powershell -ExecutionPolicy Bypass -File "%~dp0servidor.ps1"
timeout /t 2 >nul
start http://localhost:8080/
