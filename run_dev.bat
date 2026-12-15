@echo off
setlocal

:: =====================================================================
::  Dr. Ambedkar Institute of Technology for Divyangjan (AITD), Kanpur
::          CAMPUS PLACEMENT MANAGEMENT SYSTEM LAUNCHER
:: =====================================================================

set "PROJECT_ROOT=c:\Users\anura\Downloads\CAMPUS PLACEMENT MANAGER"
set "BACKEND_DIR=%PROJECT_ROOT%\backend"
set "FRONTEND_DIR=%PROJECT_ROOT%\frontend"
set "PYTHON=%BACKEND_DIR%\venv\Scripts\python.exe"

cls
echo.
echo  =====================================================================
echo   Dr. Ambedkar Institute of Technology for Divyangjan (AITD), Kanpur
echo                CAMPUS PLACEMENT MANAGEMENT SYSTEM
echo  =====================================================================
echo.

:: --- Verify backend exists ---
if not exist "%PYTHON%" (
    echo  [ERROR] Python venv not found at: %BACKEND_DIR%\venv\
    echo  Please run setup first. Press any key to exit.
    pause >nul
    exit /b 1
)

:: --- Kill any existing processes on ports 8000 and 5173 ---
echo  [0/3] Clearing ports 8000 and 5173...
for /f "tokens=5" %%a in ('netstat -aon ^| findstr ":8000 " 2^>nul') do (
    taskkill /PID %%a /F >nul 2>&1
)
for /f "tokens=5" %%a in ('netstat -aon ^| findstr ":5173 " 2^>nul') do (
    taskkill /PID %%a /F >nul 2>&1
)
timeout /t 1 /nobreak >nul

echo.
echo  [1/3] Starting Django REST Backend on http://localhost:8000 ...
start "AITD Backend ^(Django API^)" cmd /k "cd /d "%BACKEND_DIR%" && .\venv\Scripts\activate && python manage.py runserver 8000"

echo  [2/3] Waiting for backend to initialize...
timeout /t 5 /nobreak >nul

echo  [3/3] Starting React + Vite Frontend on http://localhost:5173 ...
start "AITD Frontend ^(Vite React^)" cmd /k "cd /d "%FRONTEND_DIR%" && npm run dev"

echo  [4/4] Opening browser in 6 seconds...
timeout /t 6 /nobreak >nul
start "" "http://localhost:5173"

echo.
echo  =====================================================================
echo   Both servers are running! Your browser should open automatically.
echo.
echo   Frontend  :  http://localhost:5173
echo   Backend   :  http://localhost:8000/api/
echo   Admin     :  http://localhost:8000/admin/
echo.
echo   Quick Demo Logins:
echo     TPO/Admin : tpo@aitd.ac.in              / admin@aitd123
echo     Student   : aarav.sharma1@aitd.ac.in    / student@123
echo     Recruiter : hr@tataconsultancy.com       / company@123
echo     HOD       : hod.cse@aitd.ac.in           / faculty@aitd123
echo.
echo   Close this window to STOP both servers.
echo  =====================================================================
echo.
pause
endlocal
