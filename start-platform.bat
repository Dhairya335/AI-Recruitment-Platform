@echo off
echo ========================================
echo AI Recruitment Platform - Quick Start
echo ========================================
echo.

echo Starting Backend Server...
cd backend\algorithms
start cmd /k "python main.py"

echo.
echo Waiting 3 seconds for backend to start...
timeout /t 3 /nobreak > nul

echo Starting Frontend Server...
cd ..\..\frontend
start cmd /k "npm run dev"

echo.
echo ========================================
echo Platform is starting up!
echo ========================================
echo Backend: http://localhost:8000
echo Frontend: http://localhost:3000
echo API Docs: http://localhost:8000/docs
echo ========================================
echo.
echo Both servers are running in separate windows.
echo Close this window when done.
pause > nul