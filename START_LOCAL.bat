@echo off
setlocal
cd /d "%~dp0"
set "PORT=8765"
where py >nul 2>nul
if errorlevel 1 goto no_python
start "A.P.A. local preview" cmd /c "py -m http.server %PORT% --bind 127.0.0.1"
timeout /t 2 /nobreak >nul
start "" "http://127.0.0.1:%PORT%/"
echo.
echo Another Pair of Arms is running at http://127.0.0.1:%PORT%/
echo Keep this window open while browsing. Close it to stop the server.
pause
exit /b
:no_python
where python >nul 2>nul
if errorlevel 1 goto file_fallback
start "A.P.A. local preview" cmd /c "python -m http.server %PORT% --bind 127.0.0.1"
timeout /t 2 /nobreak >nul
start "" "http://127.0.0.1:%PORT%/"
echo Keep the server window open while browsing.
pause
exit /b
:file_fallback
echo Python 3 was not found. Opening index.html directly.
echo Some browser features may need a local server.
start "" "index.html"
pause
