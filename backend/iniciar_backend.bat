@echo off
title VibeStream Backend
cd /d "%~dp0"
echo.
echo  ============================================
echo   VibeStream API - Puerto 8000
echo  ============================================
echo.
python -m uvicorn main:app --host 0.0.0.0 --port 8000
echo.
echo  El servidor se detuvo. Presiona cualquier tecla para cerrar.
pause
