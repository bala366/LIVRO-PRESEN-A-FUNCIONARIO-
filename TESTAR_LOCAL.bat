@echo off
cd /d "%~dp0"
where npm >nul 2>&1 || (echo Node.js/npm nao encontrado.& pause & exit /b 1)
if not exist node_modules npm install --no-audit --no-fund
call npm start
pause
