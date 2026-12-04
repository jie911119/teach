@echo off
setlocal
cd /d "%~dp0"
title Animal Presentation Server
color 0A

set "PYTHON="
set "PYTHON_MODE="

if exist "%~dp0python\python.exe" (
    set "PYTHON=%~dp0python\python.exe"
    set "PYTHON_MODE=direct"
)

if not defined PYTHON_MODE (
    where py >nul 2>nul
    if not errorlevel 1 set "PYTHON_MODE=py"
)

if not defined PYTHON_MODE (
    where python >nul 2>nul
    if not errorlevel 1 set "PYTHON_MODE=python"
)

if not defined PYTHON_MODE (
    echo.
    echo [ERROR] Python was not found. Install Python or add it to PATH.
    echo.
    pause
    exit /b 1
)

echo Starting the presentation and phone remote-control server...
if "%PYTHON_MODE%"=="direct" "%PYTHON%" "%~dp0server.py"
if "%PYTHON_MODE%"=="py" py "%~dp0server.py"
if "%PYTHON_MODE%"=="python" python "%~dp0server.py"

set "SERVER_EXIT=%ERRORLEVEL%"
if not "%SERVER_EXIT%"=="0" (
    echo.
    echo [ERROR] The server stopped with exit code %SERVER_EXIT%.
    echo Check the error message above.
    echo.
    pause
)

exit /b %SERVER_EXIT%
