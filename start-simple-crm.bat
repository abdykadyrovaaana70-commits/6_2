@echo off
cd /d "%~dp0"
set CRM_PASSWORD=redteam2026
"C:\Program Files\nodejs\node.exe" simple-crm-server.js
pause
