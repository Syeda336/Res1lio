@echo off
echo.
echo ========================================
echo    Starting Resilio Dev Server
echo ========================================
echo.
echo Starting Flask backend on port 5000...
echo Starting Vite dev server...
echo.
echo Press Ctrl+C to stop all services
echo.

start cmd /k python OpenAI.py
npm run vite

pause
