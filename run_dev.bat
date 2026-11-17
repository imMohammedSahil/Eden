@echo off
TITLE Eden Launcher
echo ========================================================
echo               Starting Eden Platform Services
echo ========================================================
echo.

:: 1. Launch Django API Server
start "Eden - Backend API (Django)" cmd /k "cd /d %~dp0backend && venv\Scripts\activate && python manage.py migrate && python manage.py runserver 127.0.0.1:8000"

:: 2. Launch Vite React Frontend
start "Eden - Frontend Web UI (React)" cmd /k "cd /d %~dp0frontend && npm run dev"

echo [OK] Backend and Frontend launchers triggered.
echo  * Frontend Client: http://localhost:5173
echo  * Backend REST API: http://localhost:8000
echo  * Admin Dashboard: http://localhost:8000/admin
echo.
echo Note: If Docker Desktop is running, you can also start Redis and Celery:
echo   - docker compose up -d
echo   - cd backend ^&^& venv\Scripts\activate ^&^& python -m celery -A core worker --loglevel=info --pool=solo
echo (By default, Celery is configured in eager mode for local development.)
echo.
pause
